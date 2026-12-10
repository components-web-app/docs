/**
 * The contact form's endpoint, written against the Fetch API so the same code runs as a
 * Vercel edge function (api/contact.ts) and in `nuxt dev` (server/api/contact.ts).
 *
 *   GET  /api/contact → { available: boolean, ticket?: string }
 *   POST /api/contact { name, email, company, topic, message, page, website, ticket, turnstileToken }
 *        → { ok: true } | { error: string, errors?: ContactErrors }
 *
 * A message is emailed through Amazon SES (the SESv2 SendEmail API, signed with
 * shared/contact/sigv4.ts) from and to hello@cwa.rocks, with the visitor's address as
 * Reply-To. Nothing is stored.
 *
 * Spam checks, cheapest first: same origin, size, a per-IP limit in the edge instance's
 * memory, a honeypot field, a signed ticket from the GET that must be at least a few
 * seconds old, the fields' own checks, then Cloudflare Turnstile when it's configured.
 */
import { CONTACT_LIMITS, normaliseContact, validateContact, type ContactErrors, type ContactFields } from './fields'
import { signRequest } from './sigv4'
import { clientIp, verifyTurnstile } from '../turnstile'

export interface ContactEnv {
  accessKeyId?: string
  secretAccessKey?: string
  region: string
  /** Where messages go. They're always sent from FROM_ADDRESS. */
  to: string
  /** Logs the email instead of sending it (local testing). */
  mock?: boolean
  turnstileSecret?: string
  turnstileVerifyUrl?: string
  /** Overrides the SES endpoint (the tests point it at a fake server). */
  sesUrl?: string
}

/** The verified SES identity is the domain cwa.rocks; this is the address on it that sends. */
export const FROM_ADDRESS = 'hello@cwa.rocks'
const FROM = `CWA website <${FROM_ADDRESS}>`

export const CONTACT_MESSAGES = {
  unavailable: 'The contact form isn’t working right now. Please email hello@cwa.rocks instead.',
  tooMany: 'You’ve sent a few messages in a short time. Please wait an hour, or email hello@cwa.rocks.',
  tooQuick: 'That was quicker than we expected. Please check your message and send it again.',
  expired: 'This form has expired. Reload the page and send your message again.',
  invalid: 'Please check the highlighted fields.',
  turnstile: 'We couldn’t confirm the message came from a person. Reload the page and try again.',
  failed: 'We couldn’t send your message. Please try again, or email hello@cwa.rocks.'
} as const

/** Reads the settings from environment variables (Vercel, or `nuxt dev`'s process.env). */
export function contactEnvFrom(env: Record<string, string | undefined>): ContactEnv {
  return {
    accessKeyId: env.NUXT_CONTACT_AWS_ACCESS_KEY_ID || undefined,
    secretAccessKey: env.NUXT_CONTACT_AWS_SECRET_ACCESS_KEY || undefined,
    region: env.NUXT_CONTACT_AWS_REGION || 'eu-west-2',
    to: env.NUXT_CONTACT_TO || FROM_ADDRESS,
    mock: env.NUXT_CONTACT_MOCK === 'true' || env.NUXT_CONTACT_MOCK === '1',
    turnstileSecret: env.NUXT_TURNSTILE_SECRET_KEY || undefined
  }
}

/**
 * Live sending needs the SES key and the Turnstile secret: the form never takes messages without
 * the bot check. Mock mode (local testing) needs neither, and checks Turnstile only if it has a secret.
 */
export function contactAvailable(env: ContactEnv): boolean {
  return Boolean((env.accessKeyId && env.secretAccessKey && env.turnstileSecret) || env.mock)
}

// ---------------------------------------------------------------------------
// Rate limit: a sliding window per IP, in the edge instance's memory. It only slows one
// client hammering one region; SES's own sending quota is the real ceiling.

const hits = new Map<string, number[]>()

export function contactRateLimited(ip: string, now = Date.now()): boolean {
  const day = 24 * 60 * 60 * 1000
  const recent = (hits.get(ip) ?? []).filter(time => now - time < day)
  const lastHour = recent.filter(time => now - time < 60 * 60 * 1000).length
  if (lastHour >= CONTACT_LIMITS.perHour || recent.length >= CONTACT_LIMITS.perDay) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) {
    for (const key of [...hits.keys()].slice(0, 1000)) hits.delete(key)
  }
  return false
}

export function resetContactRateLimits(): void {
  hits.clear()
}

// ---------------------------------------------------------------------------
// Ticket: the time the form loaded, signed, so the minimum fill time can't be faked
// by sending an earlier time. The key is derived from the AWS secret, which only this
// function has; mock mode has no secret, so it uses a fixed one.

const encoder = new TextEncoder()

async function ticketKey(env: ContactEnv): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', encoder.encode(env.secretAccessKey || 'contact-mock'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const derived = await crypto.subtle.sign('HMAC', base, encoder.encode('cwa-contact-ticket'))
  return crypto.subtle.importKey('raw', derived, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value: string): Uint8Array | undefined {
  if (!/^(?:[0-9a-f]{2})+$/.test(value)) return undefined
  return new Uint8Array(value.match(/../g)!.map(pair => parseInt(pair, 16)))
}

export async function issueTicket(env: ContactEnv, now = Date.now()): Promise<string> {
  const signature = await crypto.subtle.sign('HMAC', await ticketKey(env), encoder.encode(String(now)))
  return `${now}.${toHex(signature)}`
}

export type TicketCheck = 'ok' | 'quick' | 'expired' | 'invalid'

export async function checkTicket(ticket: unknown, env: ContactEnv, now = Date.now()): Promise<TicketCheck> {
  if (typeof ticket !== 'string' || ticket.length > 100) return 'invalid'
  const [time, signature] = ticket.split('.')
  const issued = Number(time)
  const bytes = fromHex(signature ?? '')
  if (!Number.isSafeInteger(issued) || !bytes) return 'invalid'
  if (!await crypto.subtle.verify('HMAC', await ticketKey(env), bytes as BufferSource, encoder.encode(time!))) return 'invalid'
  if (now - issued < CONTACT_LIMITS.minSeconds * 1000) return 'quick'
  if (now - issued > CONTACT_LIMITS.ticketHours * 60 * 60 * 1000) return 'expired'
  return 'ok'
}

// ---------------------------------------------------------------------------
// The email

/** The page the form was on, if it looks like one of ours. */
function pageOf(value: unknown): string | undefined {
  return typeof value === 'string' && /^\/[\w\-/]{0,100}$/.test(value) ? value : undefined
}

export function buildEmail(fields: ContactFields, page?: string) {
  const subject = `Contact form: ${fields.topic}, from ${fields.name}`
  const text = [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Company: ${fields.company || '(not given)'}`,
    `About: ${fields.topic}`,
    '',
    fields.message,
    '',
    '--',
    `Sent with the contact form on cwa.rocks${page ?? ''}. Reply to answer ${fields.name}.`
  ].join('\n')
  return { subject, text }
}

export async function sendEmail(fields: ContactFields, page: string | undefined, env: ContactEnv): Promise<void> {
  const { subject, text } = buildEmail(fields, page)
  const body = JSON.stringify({
    FromEmailAddress: FROM,
    Destination: { ToAddresses: [env.to] },
    ReplyToAddresses: [fields.email],
    Content: {
      Simple: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: { Text: { Data: text, Charset: 'UTF-8' } }
      }
    }
  })
  const url = env.sesUrl || `https://email.${env.region}.amazonaws.com/v2/email/outbound-emails`
  const headers = await signRequest(
    { method: 'POST', url, headers: { 'content-type': 'application/json' }, body },
    { accessKeyId: env.accessKeyId!, secretAccessKey: env.secretAccessKey!, region: env.region, service: 'ses' }
  )
  const response = await fetch(url, { method: 'POST', headers, body, signal: AbortSignal.timeout(10_000) })
  if (!response.ok) {
    // SES's error names the problem (e.g. AccessDeniedException, MessageRejected), never the key.
    const detail = await response.text().catch(() => '')
    throw new Error(`SES returned ${response.status}: ${detail.slice(0, 300)}`)
  }
}

// ---------------------------------------------------------------------------

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  })
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === new URL(request.url).host
  } catch {
    return false
  }
}

export async function handleContactRequest(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method === 'GET') {
    if (!contactAvailable(env)) return json({ available: false })
    return json({ available: true, ticket: await issueTicket(env) })
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  if (!sameOrigin(request)) return json({ error: 'Cross-origin requests are not accepted.' }, 403)
  if (!contactAvailable(env)) return json({ error: CONTACT_MESSAGES.unavailable }, 503)

  const raw = await request.text()
  if (raw.length > CONTACT_LIMITS.body) return json({ error: 'The message is too long.' }, 413)
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
    if (!body || typeof body !== 'object') throw new Error('not an object')
  } catch {
    return json({ error: 'The request was not valid JSON.' }, 400)
  }

  const ip = clientIp(request)
  if (contactRateLimited(ip)) return json({ error: CONTACT_MESSAGES.tooMany }, 429)

  // The honeypot: a field people can't see or reach. A bot that fills it is told it worked.
  if (typeof body.website === 'string' && body.website.trim()) {
    console.warn('[contact] honeypot filled; not sent')
    return json({ ok: true })
  }

  const ticket = await checkTicket(body.ticket, env)
  if (ticket === 'quick') return json({ error: CONTACT_MESSAGES.tooQuick }, 400)
  if (ticket !== 'ok') return json({ error: CONTACT_MESSAGES.expired }, 400)

  const fields = normaliseContact(body)
  const errors: ContactErrors = validateContact(fields)
  if (Object.keys(errors).length) return json({ error: CONTACT_MESSAGES.invalid, errors }, 422)

  if (!await verifyTurnstile(body.turnstileToken, ip, { secret: env.turnstileSecret, verifyUrl: env.turnstileVerifyUrl }, 'contact')) {
    return json({ error: CONTACT_MESSAGES.turnstile }, 403)
  }

  const page = pageOf(body.page)
  if (env.mock) {
    const { subject, text } = buildEmail(fields, page)
    console.info(`[contact] mock: not sent. To ${env.to}, Reply-To ${fields.email}\nSubject: ${subject}\n\n${text}`)
    return json({ ok: true })
  }
  try {
    await sendEmail(fields, page, env)
  } catch (error) {
    console.error('[contact]', error)
    return json({ error: CONTACT_MESSAGES.failed }, 502)
  }
  return json({ ok: true })
}
