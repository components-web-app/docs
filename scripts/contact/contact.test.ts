/**
 * Tests for the contact form's endpoint and its AWS request signing.
 *
 *   pnpm test:contact
 *
 * Nothing here calls AWS: SES and Turnstile are fake servers on localhost.
 */
import { createServer, type IncomingMessage } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { signRequest } from '../../shared/contact/sigv4.ts'
import { CONTACT_LIMITS, validateContact, normaliseContact } from '../../shared/contact/fields.ts'
import {
  CONTACT_MESSAGES, checkTicket, contactAvailable, contactEnvFrom, contactRateLimited, handleContactRequest,
  issueTicket, resetContactRateLimits, type ContactEnv
} from '../../shared/contact/handler.ts'

// AWS's published SigV4 test suite: get-vanilla, post-vanilla and get-vanilla-query-order-key-case
// (https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv-create-signed-request.html).
const EXAMPLE = { accessKeyId: 'AKIDEXAMPLE', secretAccessKey: 'wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY', region: 'us-east-1', service: 'service' }
const EXAMPLE_TIME = new Date('2015-08-30T12:36:00Z')

describe('signRequest', () => {
  it('matches AWS\'s get-vanilla', async () => {
    const headers = await signRequest({ method: 'GET', url: 'https://example.amazonaws.com/' }, EXAMPLE, EXAMPLE_TIME)
    assert.equal(headers['x-amz-date'], '20150830T123600Z')
    assert.equal(headers.authorization, 'AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20150830/us-east-1/service/aws4_request, '
    + 'SignedHeaders=host;x-amz-date, Signature=5fa00fa31553b73ebf1942676e86291e8372ff2a2260956d9b8aae1d763fbf31')
  })
  it('matches AWS\'s post-vanilla', async () => {
    const headers = await signRequest({ method: 'POST', url: 'https://example.amazonaws.com/' }, EXAMPLE, EXAMPLE_TIME)
    assert.match(headers.authorization!, /Signature=5da7c1a2acd57cee7505fc6676e4e544621c30862966e37dddb68e92efbe5d6b$/)
  })
  it('matches AWS\'s get-vanilla-query-order-key-case', async () => {
    const headers = await signRequest({ method: 'GET', url: 'https://example.amazonaws.com/?Param2=value2&Param1=value1' }, EXAMPLE, EXAMPLE_TIME)
    assert.match(headers.authorization!, /Signature=b97d918cfa904a5beff61c982a1b6f458b799221646efd99d3219ec94cdf2500$/)
  })
  it('signs an SES JSON request as aws4fetch 1.0.20 does', async () => {
    const headers = await signRequest({
      method: 'POST',
      url: 'https://email.eu-west-2.amazonaws.com/v2/email/outbound-emails',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ hello: 'world' })
    }, { ...EXAMPLE, region: 'eu-west-2', service: 'ses' }, new Date('2026-12-10T10:15:00Z'))
    assert.equal(headers.authorization, 'AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20261210/eu-west-2/ses/aws4_request, '
    + 'SignedHeaders=content-type;host;x-amz-date, Signature=26aadcec83d90ac3fec613ef484782f3b125a7a586e2d682d5e306d107d9b645')
    assert.equal(headers['content-type'], 'application/json')
  })
})

const GOOD = { name: 'Ada Lovelace', email: 'ada@example.com', company: 'Engines Ltd', topic: 'Agency plan', message: 'We run twelve sites on CWA and want cover.' }

describe('validateContact', () => {
  it('accepts a good message, with or without a company', () => {
    assert.deepEqual(validateContact(normaliseContact(GOOD)), {})
    assert.deepEqual(validateContact(normaliseContact({ ...GOOD, company: '' })), {})
  })
  it('names every missing field', () => {
    assert.deepEqual(Object.keys(validateContact(normaliseContact({}))).sort(), ['email', 'message', 'name', 'topic'])
  })
  it('refuses addresses that could add headers or recipients', () => {
    for (const email of ['ada@example', 'ada@example.com\nBcc: x@y.com', 'a@b.com, c@d.com', 'Ada <ada@example.com>', 'ada example@x.com']) {
      assert.ok(validateContact({ ...GOOD, email }).email, email)
    }
  })
  it('refuses line breaks in one-line fields, unknown topics and long messages', () => {
    assert.ok(validateContact({ ...GOOD, name: 'Ada\r\nBcc: x@y.com' }).name)
    assert.ok(validateContact({ ...GOOD, company: 'A\nB' }).company)
    assert.ok(validateContact({ ...GOOD, topic: 'Starter plan' }).topic)
    assert.ok(validateContact({ ...GOOD, message: 'Hi' }).message)
    assert.ok(validateContact({ ...GOOD, message: 'x'.repeat(CONTACT_LIMITS.message + 1) }).message)
    assert.ok(validateContact({ ...GOOD, name: 'x'.repeat(CONTACT_LIMITS.name + 1) }).name)
  })
})

describe('contactEnvFrom', () => {
  it('needs both halves of the key, or mock mode', () => {
    assert.equal(contactAvailable(contactEnvFrom({})), false)
    assert.equal(contactAvailable(contactEnvFrom({ NUXT_CONTACT_AWS_ACCESS_KEY_ID: 'AKID' })), false)
    // The key alone isn't enough: live sending also needs Turnstile
    assert.equal(contactAvailable(contactEnvFrom({ NUXT_CONTACT_AWS_ACCESS_KEY_ID: 'AKID', NUXT_CONTACT_AWS_SECRET_ACCESS_KEY: 's' })), false)
    assert.equal(contactAvailable(contactEnvFrom({ NUXT_CONTACT_AWS_ACCESS_KEY_ID: 'AKID', NUXT_CONTACT_AWS_SECRET_ACCESS_KEY: 's', NUXT_TURNSTILE_SECRET_KEY: 't' })), true)
    assert.equal(contactAvailable(contactEnvFrom({ NUXT_CONTACT_MOCK: 'true' })), true)
  })
  it('defaults to London and hello@cwa.rocks', () => {
    const env = contactEnvFrom({})
    assert.equal(env.region, 'eu-west-2')
    assert.equal(env.to, 'hello@cwa.rocks')
  })
})

describe('tickets', () => {
  const env: ContactEnv = { region: 'eu-west-2', to: 'hello@cwa.rocks', secretAccessKey: 'secret' }
  it('must be a few seconds old, and less than a day', async () => {
    const ticket = await issueTicket(env, 1_000_000)
    assert.equal(await checkTicket(ticket, env, 1_000_500), 'quick')
    assert.equal(await checkTicket(ticket, env, 1_000_000 + CONTACT_LIMITS.minSeconds * 1000), 'ok')
    assert.equal(await checkTicket(ticket, env, 1_000_000 + 25 * 60 * 60 * 1000), 'expired')
  })
  it('can\'t be backdated or signed with another key', async () => {
    const ticket = await issueTicket(env, 1_000_000)
    const [, signature] = ticket.split('.')
    assert.equal(await checkTicket(`900000.${signature}`, env, 1_010_000), 'invalid')
    assert.equal(await checkTicket(ticket, { ...env, secretAccessKey: 'other' }, 1_010_000), 'invalid')
    assert.equal(await checkTicket('nonsense', env), 'invalid')
    assert.equal(await checkTicket(undefined, env), 'invalid')
  })
})

describe('contactRateLimited', () => {
  beforeEach(resetContactRateLimits)
  it('allows a few messages an hour from one address', () => {
    const now = Date.now()
    for (let i = 0; i < CONTACT_LIMITS.perHour; i++) assert.equal(contactRateLimited('1.2.3.4', now), false)
    assert.equal(contactRateLimited('1.2.3.4', now), true)
    assert.equal(contactRateLimited('5.6.7.8', now), false)
    assert.equal(contactRateLimited('1.2.3.4', now + 61 * 60 * 1000), false)
  })
})

// ---------------------------------------------------------------------------
// The endpoint, against fake SES and Turnstile servers

interface Received {
  path: string
  headers: IncomingMessage['headers']
  body: string
}

describe('handleContactRequest', () => {
  /** Requests to fake SES */
  const received: Received[] = []
  /** Bodies sent to fake Turnstile siteverify */
  const verifies: string[] = []
  let sesStatus = 200
  let turnstileOk = true
  let base = ''
  const server = createServer((request, response) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
    })
    request.on('end', () => {
      if (request.url === '/siteverify') {
        verifies.push(body)
        response.setHeader('content-type', 'application/json')
        response.end(JSON.stringify({ success: turnstileOk }))
        return
      }
      received.push({ path: request.url ?? '', headers: request.headers, body })
      response.statusCode = sesStatus
      response.setHeader('content-type', 'application/json')
      response.end(sesStatus === 200 ? '{"MessageId":"m1"}' : '{"message":"Access denied"}')
    })
  })

  before(async () => {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  after(() => {
    server.close()
  })
  beforeEach(() => {
    received.length = 0
    verifies.length = 0
    sesStatus = 200
    turnstileOk = true
    resetContactRateLimits()
  })

  const liveEnv = (): ContactEnv => ({
    accessKeyId: 'AKIDTEST',
    secretAccessKey: 'test-secret',
    region: 'eu-west-2',
    to: 'hello@cwa.rocks',
    sesUrl: `${base}/v2/email/outbound-emails`,
    turnstileSecret: 'ts-secret',
    turnstileVerifyUrl: `${base}/siteverify`
  })
  const oldTicket = (env: ContactEnv) => issueTicket(env, Date.now() - 10_000)
  const post = (body: unknown, headers: Record<string, string> = {}) => new Request('https://cwa.rocks/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'origin': 'https://cwa.rocks', 'x-real-ip': '9.9.9.9', ...headers },
    // A Turnstile token unless the test sets its own (the fake siteverify decides if it passes)
    body: typeof body === 'string' ? body : JSON.stringify({ turnstileToken: 'good', ...(body as object) })
  })

  it('says whether it\'s available, with a ticket', async () => {
    const off = await (await handleContactRequest(new Request('https://cwa.rocks/api/contact'), { region: 'eu-west-2', to: 'x@y.com' })).json()
    assert.deepEqual(off, { available: false })
    const on = await (await handleContactRequest(new Request('https://cwa.rocks/api/contact'), liveEnv())).json() as { available: boolean, ticket: string }
    assert.equal(on.available, true)
    assert.match(on.ticket, /^\d+\.[0-9a-f]{64}$/)
  })

  it('sends a signed SESv2 SendEmail with the visitor as Reply-To', async () => {
    const env = liveEnv()
    const response = await handleContactRequest(post({ ...GOOD, page: '/support', website: '', ticket: await oldTicket(env) }), env)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ok: true })
    assert.equal(received.length, 1)
    const [ses] = received
    assert.equal(ses!.path, '/v2/email/outbound-emails')
    assert.match(String(ses!.headers.authorization), /^AWS4-HMAC-SHA256 Credential=AKIDTEST\/\d{8}\/eu-west-2\/ses\/aws4_request, SignedHeaders=content-type;host;x-amz-date, Signature=[0-9a-f]{64}$/)
    const email = JSON.parse(ses!.body)
    assert.equal(email.FromEmailAddress, 'CWA website <hello@cwa.rocks>')
    assert.deepEqual(email.Destination, { ToAddresses: ['hello@cwa.rocks'] })
    assert.deepEqual(email.ReplyToAddresses, ['ada@example.com'])
    assert.equal(email.Content.Simple.Subject.Data, 'Contact form: Agency plan, from Ada Lovelace')
    assert.match(email.Content.Simple.Body.Text.Data, /Company: Engines Ltd\nAbout: Agency plan\n\nWe run twelve sites/)
    assert.match(email.Content.Simple.Body.Text.Data, /cwa\.rocks\/support/)
  })

  it('logs instead of sending in mock mode', async () => {
    const env: ContactEnv = { region: 'eu-west-2', to: 'hello@cwa.rocks', mock: true, sesUrl: liveEnv().sesUrl }
    const response = await handleContactRequest(post({ ...GOOD, ticket: await oldTicket(env) }), env)
    assert.equal(response.status, 200)
    assert.equal(received.length, 0)
  })

  it('pretends to accept a filled honeypot, and sends nothing', async () => {
    const env = liveEnv()
    const response = await handleContactRequest(post({ ...GOOD, website: 'http://spam.example', ticket: await oldTicket(env) }), env)
    assert.deepEqual(await response.json(), { ok: true })
    assert.equal(received.length, 0)
  })

  it('refuses a form sent too quickly, or without a ticket', async () => {
    const env = liveEnv()
    const quick = await handleContactRequest(post({ ...GOOD, ticket: await issueTicket(env) }), env)
    assert.equal(quick.status, 400)
    assert.equal((await quick.json() as { error: string }).error, CONTACT_MESSAGES.tooQuick)
    const none = await handleContactRequest(post(GOOD), env)
    assert.equal((await none.json() as { error: string }).error, CONTACT_MESSAGES.expired)
    assert.equal(received.length, 0)
  })

  it('returns each field\'s error', async () => {
    const env = liveEnv()
    const response = await handleContactRequest(post({ ...GOOD, email: 'nope', topic: '', ticket: await oldTicket(env) }), env)
    assert.equal(response.status, 422)
    const result = await response.json() as { errors: Record<string, string> }
    assert.deepEqual(Object.keys(result.errors).sort(), ['email', 'topic'])
    assert.equal(received.length, 0)
  })

  it('refuses other origins, big bodies, bad JSON and other methods', async () => {
    const env = liveEnv()
    assert.equal((await handleContactRequest(post(GOOD, { origin: 'https://evil.example' }), env)).status, 403)
    assert.equal((await handleContactRequest(post('x'.repeat(CONTACT_LIMITS.body + 1)), env)).status, 413)
    assert.equal((await handleContactRequest(post('{'), env)).status, 400)
    assert.equal((await handleContactRequest(new Request('https://cwa.rocks/api/contact', { method: 'PUT' }), env)).status, 405)
  })

  it('is unavailable without a key', async () => {
    const response = await handleContactRequest(post(GOOD), { region: 'eu-west-2', to: 'hello@cwa.rocks' })
    assert.equal(response.status, 503)
  })

  it('limits one address', async () => {
    const env = liveEnv()
    const ticket = await oldTicket(env)
    for (let i = 0; i < CONTACT_LIMITS.perHour; i++) {
      assert.equal((await handleContactRequest(post({ ...GOOD, ticket }), env)).status, 200)
    }
    assert.equal((await handleContactRequest(post({ ...GOOD, ticket }), env)).status, 429)
  })

  it('is unavailable without Turnstile, even with the key', async () => {
    const env = { ...liveEnv(), turnstileSecret: undefined }
    assert.deepEqual(await (await handleContactRequest(new Request('https://cwa.rocks/api/contact'), env)).json(), { available: false })
    assert.equal((await handleContactRequest(post({ ...GOOD, ticket: await oldTicket(env) }), env)).status, 503)
    assert.equal(received.length, 0)
  })

  it('checks Turnstile', async () => {
    const env = liveEnv()
    const ticket = await oldTicket(env)
    assert.equal((await handleContactRequest(post({ ...GOOD, ticket, turnstileToken: '' }), env)).status, 403)
    turnstileOk = false
    assert.equal((await handleContactRequest(post({ ...GOOD, ticket, turnstileToken: 'bad' }), env)).status, 403)
    turnstileOk = true
    assert.equal((await handleContactRequest(post({ ...GOOD, ticket, turnstileToken: 'good' }), env)).status, 200)
    assert.match(verifies.at(-1)!, /remoteip=9\.9\.9\.9/)
  })

  it('says so when SES refuses', async () => {
    sesStatus = 403
    const env = liveEnv()
    const response = await handleContactRequest(post({ ...GOOD, ticket: await oldTicket(env) }), env)
    assert.equal(response.status, 502)
    assert.equal((await response.json() as { error: string }).error, CONTACT_MESSAGES.failed)
  })
})
