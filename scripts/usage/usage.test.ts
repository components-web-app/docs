import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleUsageRequest, usageEnvFrom, usageFields } from '../../shared/usage/handler'

const good = {
  v: 1, event: 'create', cli: '2.0.0-alpha.67', node: '24', os: 'darwin', arch: 'arm64', dockerMemory: '4-8',
  options: { ci: 'github', deploy: 'kubernetes', content: 'home', template: 'release', start: true, installDeps: true },
  ok: true, failedStep: null, seconds: 95
}
const post = (body: unknown, type = 'application/json') => new Request('https://cwa.rocks/api/usage', {
  method: 'POST', headers: { 'content-type': type }, body: typeof body === 'string' ? body : JSON.stringify(body)
})

test('a valid report becomes fixed counters', () => {
  assert.deepEqual(usageFields(good), ['reports', 'cli:2.0.0-alpha.67', 'node:24', 'os:darwin', 'arch:arm64', 'dockerMemory:4-8', 'ok:true', 'duration:1-2m',
    'ci:github', 'deploy:kubernetes', 'content:home', 'template:release', 'start:true', 'installDeps:true'])
})

test('a failed run counts its step', () => {
  assert.ok(usageFields({ ...good, ok: false, failedStep: 'start' })!.includes('failedStep:start'))
  assert.equal(usageFields({ ...good, ok: true, failedStep: 'start' }), null)
})

test('anything outside the fixed values is refused', () => {
  for (const bad of [
    { ...good, extra: 'x' },
    { ...good, cli: 'my-project' },
    { ...good, os: 'Daniel’s Mac' },
    { ...good, node: 'v24.1.0' },
    { ...good, options: { ...good.options, ci: 'jenkins' } },
    { ...good, options: { ...good.options, name: 'acme' } },
    { ...good, options: { ...good.options, theme: '../my-theme' } },
    { ...good, options: { ...good.options, components: 2 } },
    { ...good, options: { ...good.options, theme: 'essentials' } },
    { ...good, seconds: 1.5 },
    { ...good, v: 2 },
    [], null, 'x'
  ]) assert.equal(usageFields(bad), null, JSON.stringify(bad))
})

test('the handler forwards only the report\'s body, with no sender headers', async () => {
  const calls: { url: string, body: string, headers: Headers }[] = []
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: init.body as string, headers: new Headers(init.headers) })
    return new Response(null, { status: 204 })
  }) as typeof fetch
  try {
    const req = post(good)
    req.headers.set('x-forwarded-for', '203.0.113.9')
    const res = await handleUsageRequest(req, { forwardTo: 'https://stats.example/api/usage' })
    assert.equal(res.status, 204)
    assert.equal(calls.length, 1)
    assert.equal(calls[0]!.url, 'https://stats.example/api/usage')
    assert.deepEqual(JSON.parse(calls[0]!.body), good)
    assert.deepEqual([...calls[0]!.headers.keys()], ['content-type'])
    assert.equal((await handleUsageRequest(post({ ...good, os: 'x' }), { forwardTo: 'https://stats.example/api/usage' })).status, 400)
    assert.equal(calls.length, 1, 'a refused report isn\'t forwarded')
    globalThis.fetch = (async () => new Response(null, { status: 500 })) as typeof fetch
    assert.equal((await handleUsageRequest(post(good), { forwardTo: 'https://stats.example/api/usage' })).status, 503)
  } finally { globalThis.fetch = realFetch }
})

test('the default forward address is the one template main sends to', () => {
  assert.match(usageEnvFrom({}).forwardTo!, /^https:\/\/.+\/api\/usage$/)
  assert.equal(usageEnvFrom({ NUXT_USAGE_FORWARD_URL: 'https://x.example/u' }).forwardTo, 'https://x.example/u')
})

test('status codes', async () => {
  assert.equal((await handleUsageRequest(new Request('https://cwa.rocks/api/usage'), {})).status, 405)
  assert.equal((await handleUsageRequest(post(good, 'text/plain'), {})).status, 415)
  assert.equal((await handleUsageRequest(post('{'), {})).status, 400)
  assert.equal((await handleUsageRequest(post('x'.repeat(3000)), {})).status, 413)
  assert.equal((await handleUsageRequest(post({ ...good, os: 'x' }), {})).status, 400)
  assert.equal((await handleUsageRequest(post(good), {})).status, 503, 'no store: the CLI prints nothing')
  assert.equal((await handleUsageRequest(post(good), { mock: true })).status, 204)
})

test('accepts a theme and a component count, and counts them', () => {
  const fields = usageFields({ ...good, options: { ...good.options, theme: 'playground', components: '2-3' } })
  assert.ok(fields?.includes('theme:playground') && fields.includes('components:2-3'))
  assert.ok(usageFields(good), 'a report without them is still accepted')
})
