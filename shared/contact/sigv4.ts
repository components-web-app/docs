/**
 * AWS Signature Version 4, with Web Crypto only, so it runs in a Vercel edge function
 * (the AWS SDK's credential chain imports node modules the edge bundler refuses).
 * Enough for one JSON POST to the SESv2 API; scripts/contact/contact.test.ts checks it
 * against AWS's published test vectors.
 *
 * https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv-create-signed-request.html
 */

export interface SigV4Credentials {
  accessKeyId: string
  secretAccessKey: string
  region: string
  service: string
}

export interface SigV4Request {
  method: string
  url: string
  headers?: Record<string, string>
  body?: string
}

const encoder = new TextEncoder()

function hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

async function sha256Hex(data: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(data)))
}

async function hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey('raw', key as BufferSource, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data))
}

/** RFC 3986 encoding, as SigV4 wants it: everything but unreserved characters. */
function uriEncode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
}

/** `20150830T123600Z` */
export function amzDate(date: Date): string {
  return date.toISOString().replace(/[:-]|\.\d{3}/g, '')
}

/**
 * Returns the headers to send: the request's own, plus `x-amz-date` and `authorization`.
 * `now` is for the tests.
 */
export async function signRequest(request: SigV4Request, credentials: SigV4Credentials, now = new Date()): Promise<Record<string, string>> {
  const url = new URL(request.url)
  const datetime = amzDate(now)
  const date = datetime.slice(0, 8)
  const body = request.body ?? ''

  const headers: Record<string, string> = {}
  for (const [name, value] of Object.entries(request.headers ?? {})) headers[name.toLowerCase()] = value
  headers.host = url.host
  headers['x-amz-date'] = datetime

  const names = Object.keys(headers).sort()
  const canonicalHeaders = names.map(name => `${name}:${headers[name]!.trim().replace(/\s+/g, ' ')}\n`).join('')
  const signedHeaders = names.join(';')

  const path = url.pathname.split('/').map(segment => uriEncode(decodeURIComponent(segment))).join('/') || '/'
  const query = [...url.searchParams.entries()]
    .map(([key, value]) => [uriEncode(key), uriEncode(value)] as const)
    .sort(([a, x], [b, y]) => a < b ? -1 : a > b ? 1 : x < y ? -1 : x > y ? 1 : 0)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  const canonicalRequest = [request.method.toUpperCase(), path, query, canonicalHeaders, signedHeaders, await sha256Hex(body)].join('\n')
  const scope = `${date}/${credentials.region}/${credentials.service}/aws4_request`
  const stringToSign = ['AWS4-HMAC-SHA256', datetime, scope, await sha256Hex(canonicalRequest)].join('\n')

  let key = await hmac(encoder.encode(`AWS4${credentials.secretAccessKey}`), date)
  key = await hmac(key, credentials.region)
  key = await hmac(key, credentials.service)
  key = await hmac(key, 'aws4_request')
  const signature = hex(await hmac(key, stringToSign))

  const out: Record<string, string> = { ...request.headers, 'x-amz-date': datetime }
  out.authorization = `AWS4-HMAC-SHA256 Credential=${credentials.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  return out
}
