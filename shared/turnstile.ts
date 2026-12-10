/**
 * Cloudflare Turnstile's server-side check, for the edge functions (/api/chat, /api/contact).
 * The browser gets a token from the widget (app/composables/useTurnstile.ts); the function
 * sends it to Cloudflare with the secret key. Tokens are single use.
 * With no secret configured, every request passes: Turnstile is optional.
 */
export interface TurnstileEnv {
  secret?: string
  /** Overrides siteverify's URL (the tests point it at a fake server). */
  verifyUrl?: string
}

export async function verifyTurnstile(token: unknown, ip: string, env: TurnstileEnv, label = 'turnstile'): Promise<boolean> {
  if (!env.secret) return true
  if (typeof token !== 'string' || !token || token.length > 2048) return false
  const form = new URLSearchParams({ secret: env.secret, response: token })
  if (ip !== 'unknown') form.set('remoteip', ip)
  try {
    const response = await fetch(env.verifyUrl || 'https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(5000)
    })
    const result = await response.json() as { 'success'?: boolean, 'error-codes'?: string[] }
    if (!result.success) console.warn(`[${label}] Turnstile refused a token`, result['error-codes'])
    return result.success === true
  } catch (error) {
    console.error(`[${label}] could not reach Turnstile`, error)
    return false
  }
}

/** The visitor's IP, as Vercel passes it on. */
export function clientIp(request: Request): string {
  return request.headers.get('x-real-ip')
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown'
}
