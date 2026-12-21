// CWA Developer against the built site: `pnpm test:mcp` after `pnpm generate`.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer, type Server } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { handleMcpRequest, mcpRateLimited, pageAddress, GUIDE_PATH, MCP_LIMITS } from '../../shared/mcp/handler'
import { currentChannel } from '../../shared/docs-versions'
import { sectionsOf } from '../../shared/mcp/markdown'
import type { ChatIndex } from '../../shared/chat/types'

const PUBLIC = process.env.MCP_SITE_DIR ?? '.output/public'
let site: Server
let origin = ''

before(async () => {
  assert.ok(existsSync(`${PUBLIC}/api/chat-index.json`), 'Run pnpm generate first')
  site = createServer((request, response) => {
    const file = PUBLIC + request.url
    if (!existsSync(file)) return response.writeHead(404).end()
    response.writeHead(200, { 'content-type': file.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'application/json' }).end(readFileSync(file))
  }).listen(0, '127.0.0.1')
  await new Promise(resolve => site.once('listening', resolve))
  origin = `http://127.0.0.1:${(site.address() as AddressInfo).port}`
})
after(() => site.close())

const VERSION = '2026-07-28'
/** A request as today's clients send it, or as those from before 2026-07-28 do. */
async function call(method: string, params: Record<string, unknown> = {}, modern = true) {
  const headers: Record<string, string> = { 'content-type': 'application/json', 'accept': 'application/json, text/event-stream' }
  if (modern) {
    headers['mcp-protocol-version'] = VERSION
    headers['mcp-method'] = method
    if (typeof params.name === 'string') headers['mcp-name'] = params.name
    params = { ...params, _meta: {
      'io.modelcontextprotocol/protocolVersion': VERSION,
      'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' },
      'io.modelcontextprotocol/clientCapabilities': {}
    } }
  }
  const response = await handleMcpRequest(new Request('https://cwa.rocks/api/mcp', {
    method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
  }), { docsOrigin: origin })
  const body = await response.text()
  const json = response.headers.get('content-type')?.includes('event-stream') ? body.split('\n').find(line => line.startsWith('data:'))!.slice(5) : body
  return { status: response.status, headers: response.headers, body: JSON.parse(json) }
}
const tool = async (name: string, args: Record<string, unknown> = {}, modern = true) => {
  const { body } = await call('tools/call', { name, arguments: args }, modern)
  assert.ok(body.result, JSON.stringify(body))
  return { text: body.result.content[0].text as string, isError: !!body.result.isError }
}

for (const modern of [true, false]) {
  const era = modern ? 'current clients' : 'older clients'
  test(`${era}: connects, and lists three read-only tools`, async () => {
    const hello = modern
      ? await call('server/discover')
      : await call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } }, false)
    assert.equal(hello.status, 200, JSON.stringify(hello.body))
    assert.match(hello.body.result.instructions, /get_site_guide/)
    assert.ok(!hello.body.result.capabilities.tools.listChanged)
    assert.match(hello.body.result.instructions, /\/llms\.txt lists/)
    assert.match(JSON.stringify(hello.body.result), /CWA Developer/)
    const { body } = await call('tools/list', {}, modern)
    assert.deepEqual(body.result.tools.map((each: { name: string }) => each.name).sort(), ['get_site_guide', 'read_page', 'search_docs'])
    assert.ok(body.result.tools.every((each: { annotations: { readOnlyHint: boolean } }) => each.annotations.readOnlyHint))
  })
  test(`${era}: the guide is the docs page`, async () => {
    assert.equal((await tool('get_site_guide', {}, modern)).text, readFileSync(`${PUBLIC}${GUIDE_PATH}.md`, 'utf8'))
  })
}

test('search finds the page a developer needs', async () => {
  for (const [query, expected] of [
    ['restrict which components a group allows', '/nuxt-module/building-your-ui/categorise-and-restrict'],
    ['make:component options', '/nuxt-module/building-your-ui/cwa-cli'],
    ['style or UI variant', '/guides/alternative-ui-variants'],
    ['send an email when a form is submitted', '/api/components/built-ins/form-component'],
    ['Collection perPage', '/api/components/built-ins/collection-component']
  ] as const) {
    const { text } = await tool('search_docs', { query })
    assert.ok(text.includes(expected), `${query}: ${text.match(/^http.*$/gm)?.join(' ')}`)
    assert.ok(text.length < MCP_LIMITS.searchChars * 1.2)
  }
  assert.match((await tool('search_docs', { query: 'zzqqxx' })).text, /Nothing in the docs matches/)
})

test('finds and reads the pages about CWA, for what it is and who it\'s for', async () => {
  for (const [query, expected] of [
    ['what is CWA, its features and benefits', '/features'],
    ['is CWA right for an agency building client websites', '/built-for/agencies'],
    ['how does CWA compare with WordPress', '/compare']
  ] as const) {
    const { text } = await tool('search_docs', { query })
    assert.ok(text.match(/^http.*$/gm)?.some(url => url.endsWith(expected)), `${query}: ${text.match(/^http.*$/gm)?.join(' ')}`)
  }
  for (const query of ['what is CWA', 'What is the CWA?']) {
    const urls = (await tool('search_docs', { query })).text.match(/^http.*$/gm) ?? []
    assert.ok(urls.some(url => url.endsWith('/features')) && urls.some(url => /\/$/.test(url)), `${query}: ${urls.join(' ')}`)
  }
  for (const page of ['/features', 'https://cwa.rocks/built-for/agencies', 'compare/']) {
    const { text, isError } = await tool('read_page', { page })
    assert.ok(!isError && text.startsWith('# ') && text.length > 500, `${page}: ${text.slice(0, 300)}`)
  }
})

test('reads a page, one section, and says what to do when neither is there', async () => {
  const page = await tool('read_page', { page: 'https://cwa.rocks/guides/your-first-component.md' })
  assert.match(page.text, /^# Your First Component/)
  assert.match(page.text, /```/)
  const part = await tool('read_page', { page: '/api/components/built-ins/form-component#security' })
  assert.match(part.text, /^## Security/)
  assert.doesNotMatch(part.text, /^## On the Front-End/m)
  const missing = await tool('read_page', { page: '/api/components/built-ins/form-component#nope' })
  assert.ok(missing.isError && missing.text.includes('#security'))
  for (const bad of ['/nope', '/../package.json', 'https://example.com/', '//example.com/x', '/api/chat-index.json', '/privacy']) {
    assert.ok((await tool('read_page', { page: bad })).isError, bad)
  }
})

test('every page can be read, and every section address in the index works', async () => {
  const index = JSON.parse(readFileSync(`${PUBLIC}/api/chat-index.json`, 'utf8')) as ChatIndex
  const urls = [...new Set(index.chunks.map(chunk => chunk.url))].filter(url => existsSync(`${PUBLIC}${url.split('#')[0]}.md`))
  const pages = [...new Set(urls.map(url => url.split('#')[0]!))]
  assert.ok(pages.length > 100, String(pages.length))
  const ids = new Map(pages.map(page => [page, new Set(sectionsOf(readFileSync(`${PUBLIC}${page}.md`, 'utf8')).map(({ id }) => id))]))
  assert.deepEqual(urls.filter(url => url.includes('#') && !ids.get(url.split('#')[0]!)!.has(url.split('#')[1]!)), [])
  for (const page of pages) {
    const { text, isError } = await tool('read_page', { page })
    assert.ok(!isError && text.length < MCP_LIMITS.pageChars * 1.2, page)
  }
})

test('addresses are read whichever way they are written', () => {
  for (const each of ['/api/routes', 'api/routes/', '/api/routes.md', 'https://cwa.rocks/api/routes.md?x=1']) {
    assert.deepEqual(pageAddress(each), { path: '/api/routes', section: '' })
  }
  assert.deepEqual(pageAddress('/api/routes#redirects'), { path: '/api/routes', section: 'redirects' })
  // The current version's own address, which the site redirects to the plain one
  assert.deepEqual(pageAddress(`https://cwa.rocks/${currentChannel().id}/api/routes#redirects`), { path: '/api/routes', section: 'redirects' })
})

test('refuses bad input, large requests and floods', async () => {
  assert.ok((await call('tools/call', { name: 'search_docs', arguments: { query: 'x'.repeat(400) } })).body.result?.isError ?? true)
  const big = await handleMcpRequest(new Request('https://cwa.rocks/api/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ x: 'y'.repeat(MCP_LIMITS.requestBytes) }) }))
  assert.equal(big.status, 413)
  const get = await handleMcpRequest(new Request('https://cwa.rocks/api/mcp'))
  assert.equal(get.status, 405)
  const options = await handleMcpRequest(new Request('https://cwa.rocks/api/mcp', { method: 'OPTIONS' }))
  assert.equal(options.status, 204)
  assert.equal(options.headers.get('access-control-allow-origin'), '*')
  const now = Date.now()
  for (let i = 0; i < MCP_LIMITS.perMinute; i++) assert.equal(mcpRateLimited('203.0.113.9', now), false)
  assert.equal(mcpRateLimited('203.0.113.9', now), true)
  assert.equal(mcpRateLimited('203.0.113.9', now + 60_000), false)
})
