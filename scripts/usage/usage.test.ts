import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleUsageRequest, usageFields } from '../../shared/usage/handler'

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

test('the handler stores counters in the day\'s hash and nothing else', async () => {
  const calls: { url: string, body: unknown, auth: string | null }[] = []
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(init.body as string), auth: new Headers(init.headers).get('authorization') })
    return new Response('[]', { status: 200 })
  }) as typeof fetch
  try {
    const res = await handleUsageRequest(post(good), { url: 'https://example.upstash.io/', token: 't' }, new Date('2026-12-14T10:00:00Z'))
    assert.equal(res.status, 204)
    assert.equal(calls[0]!.url, 'https://example.upstash.io/pipeline')
    assert.equal(calls[0]!.auth, 'Bearer t')
    assert.deepEqual((calls[0]!.body as unknown[][])[0], ['HINCRBY', 'usage:2026-12-14', 'reports', 1])
    assert.ok((calls[0]!.body as unknown[][]).every(c => c[0] === 'HINCRBY' && c[1] === 'usage:2026-12-14'))
  } finally { globalThis.fetch = realFetch }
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
