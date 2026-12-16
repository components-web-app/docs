/**
 * Anonymous usage stats from create-cwa (docs: Installation › Usage Statistics). The CLI
 * asks first, defaults to No, and sends one POST per project. Newer create-cwa versions
 * report to the stats endpoint directly; this one is kept for older versions. It checks
 * each report against the fixed values below, then passes the report's body, and nothing
 * else (no IP address, no headers), on to that endpoint, which keeps daily counts only.
 */

/** Where create-cwa's template main sends reports (packages/create-cwa/src/telemetry.ts USAGE_URL). */
export const USAGE_FORWARD_URL = 'https://deployments.cwa.rocks/api/usage'

export type UsageEnv = { forwardTo?: string, mock?: boolean }

export function usageEnvFrom(env: Record<string, string | undefined>): UsageEnv {
  return {
    forwardTo: env.NUXT_USAGE_FORWARD_URL || USAGE_FORWARD_URL,
    mock: env.NUXT_USAGE_MOCK === 'true'
  }
}

const OS = ['aix', 'android', 'darwin', 'freebsd', 'haiku', 'linux', 'openbsd', 'sunos', 'win32', 'cygwin', 'netbsd']
const ARCH = ['arm', 'arm64', 'ia32', 'loong64', 'mips', 'mipsel', 'ppc', 'ppc64', 'riscv64', 's390', 's390x', 'x64']
const DOCKER_MEMORY = ['<3', '3-4', '4-8', '8+', 'unknown']
const OPTIONS: Record<string, readonly (string | boolean)[]> = {
  ci: ['github', 'gitlab', 'none'],
  deploy: ['kubernetes', 'server', 'none'],
  content: ['home', 'empty'],
  template: ['release', 'ref', 'local'],
  start: [true, false],
  installDeps: [true, false],
  // Our themes by name; any other name or a folder is sent as other, so no path or private name arrives.
  theme: ['none', 'cheese-shop', 'playground', 'other'],
  // How many components were picked, with what they need; not the theme's own.
  components: ['0', '1', '2-3', '4+']
}
const FAILED_STEPS = ['download', 'configure', 'install-deps', 'start']
const VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,3}(?:-[0-9A-Za-z.]{1,30})?$/
export const USAGE_MAX_BODY = 2000

export type UsageReport = {
  v: 1, event: 'create', cli: string, node: string, os: string, arch: string, dockerMemory: string
  options: Record<string, string | boolean>, ok: boolean, failedStep: string | null, seconds: number
}

/** The counters one report adds to, as `field` names in the day's hash. Null if it isn't a valid report. */
export function usageFields(body: unknown): string[] | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const r = body as Record<string, unknown>
  const keys = ['v', 'event', 'cli', 'node', 'os', 'arch', 'dockerMemory', 'options', 'ok', 'failedStep', 'seconds']
  if (Object.keys(r).some(k => !keys.includes(k))) return null
  if (r.v !== 1 || r.event !== 'create') return null
  if (typeof r.cli !== 'string' || !VERSION.test(r.cli)) return null
  if (typeof r.node !== 'string' || !/^\d{1,3}$/.test(r.node)) return null
  if (typeof r.os !== 'string' || !OS.includes(r.os)) return null
  if (typeof r.arch !== 'string' || !ARCH.includes(r.arch)) return null
  if (typeof r.dockerMemory !== 'string' || !DOCKER_MEMORY.includes(r.dockerMemory)) return null
  if (typeof r.ok !== 'boolean') return null
  if (r.failedStep !== null && (typeof r.failedStep !== 'string' || !FAILED_STEPS.includes(r.failedStep))) return null
  if (r.ok && r.failedStep !== null) return null
  if (typeof r.seconds !== 'number' || !Number.isInteger(r.seconds) || r.seconds < 0 || r.seconds > 86_400) return null
  const options = r.options
  if (!options || typeof options !== 'object' || Array.isArray(options)) return null
  const o = options as Record<string, unknown>
  if (Object.keys(o).some(k => !(k in OPTIONS))) return null
  for (const [k, v] of Object.entries(o)) if (!OPTIONS[k]!.includes(v as string | boolean)) return null

  const s = r.seconds
  const duration = s < 30 ? '<30s' : s < 60 ? '30-60s' : s < 120 ? '1-2m' : s < 300 ? '2-5m' : s < 600 ? '5-10m' : '10m+'
  return [
    'reports',
    `cli:${r.cli}`,
    `node:${r.node}`,
    `os:${r.os}`,
    `arch:${r.arch}`,
    `dockerMemory:${r.dockerMemory}`,
    `ok:${r.ok}`,
    ...(r.failedStep ? [`failedStep:${r.failedStep}`] : []),
    `duration:${duration}`,
    ...Object.entries(o).map(([k, v]) => `${k}:${v}`)
  ]
}

const json = (status: number, body?: object) => new Response(body ? JSON.stringify(body) : null, {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
})

export async function handleUsageRequest(request: Request, env: UsageEnv, now = new Date()): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'POST only' })
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return json(415, { error: 'JSON only' })
  const text = await request.text()
  if (text.length > USAGE_MAX_BODY) return json(413, { error: 'Too large' })
  let body: unknown
  try { body = JSON.parse(text) } catch { return json(400, { error: 'Not JSON' }) }
  const fields = usageFields(body)
  if (!fields) return json(400, { error: 'Not a usage report' })

  const day = now.toISOString().slice(0, 10)
  if (env.mock) {
    console.log(`[usage] ${day}`, fields.join(' '))
    return json(204)
  }
  if (!env.forwardTo) return json(503, { error: 'Not collecting' })

  const res = await fetch(env.forwardTo, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: text,
    redirect: 'error',
    signal: AbortSignal.timeout(2500)
  }).catch(() => null)
  return res?.ok ? json(204) : json(503, { error: 'Not stored' })
}
