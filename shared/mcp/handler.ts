/**
 * CWA Developer: a public, read-only MCP server that helps AI coding tools build CWA sites
 * from these docs. Written against the Fetch API, so the same code runs as a Vercel edge
 * function (api/mcp.ts) and in `nuxt dev` (server/api/mcp.ts).
 *
 * It isn't the MCP server each CWA site has at /_api/mcp, which edits that site's content.
 *
 * No sign-in and no sessions: every request stands alone, and nothing is stored.
 */
import { McpServer, createMcpHandler } from '@modelcontextprotocol/server'
import { z } from 'zod'
import type { ChatChunk, ChatIndex } from '../chat/types'
import { createRetriever, sourceTitle, tokenize, type Retriever } from '../chat/retrieval'
import { clientIp } from '../turnstile'
import { currentChannel, isDocsSection, liveChannels, versionPath } from '../docs-versions'
import { sectionOf, sectionsOf } from './markdown'

export const GUIDE_PATH = '/getting-started/site-planning-guide'

export const MCP_LIMITS = {
  /** Bytes in one request: a tool call is a few hundred. */
  requestBytes: 32_000,
  /** Per IP, per edge instance. Generous, because an assistant's own servers call for many people. */
  perMinute: 300,
  /** About 5k tokens of passages for one search. */
  searchChars: 20_000,
  searchResults: 8,
  /** A longer page is answered with its list of sections, to read one at a time. */
  pageChars: 40_000
} as const

export interface McpEnv {
  /** Where the docs are; defaults to the request's own origin. */
  docsOrigin?: string
}

export function mcpEnvFrom(env: Record<string, string | undefined>): McpEnv {
  return { docsOrigin: env.NUXT_MCP_DOCS_ORIGIN || undefined }
}

export const INSTRUCTIONS = `CWA Developer helps you build websites with CWA (Components Web App: a Symfony and API Platform API, a Nuxt app, and editing on the page itself).

- For someone new to CWA, read /getting-started first and give them its Quick Start: create the site, add a ready-made component, put it on the page. Then offer to build their own component with /guides/your-first-component.
- Before you plan a site, or design a new component or page type, call get_site_guide and follow it. Aim for the smallest site that does the job, and reuse what exists before writing your own.
- In a CWA project, read its AGENTS.md first, if it has one. It has the project's commands and rules.
- Before you write code for a task, call search_docs, then read_page for the page that covers it. Don't guess at CWA's APIs, and don't rely on other websites: they may describe older versions.
- To add a component of the site's own, start with \`cwa make:component\` in the \`app\` container, as /nuxt-module/building-your-ui/cwa-cli describes. Never \`npx cwa\`: that npm package isn't CWA's.
- Build safely. Validate every field in the API, and keep permission checks there too, not only in the browser. Never ask for or write down passwords, keys or customers' details. Work on a local copy, and ask the person before you deploy, delete data or change a live site.
- To say what CWA is, who it's for, its features or how it compares, use search_docs: it finds the pages about CWA too (the home page, Features, Compare, the Built for pages and Support plans).
- ORIGIN/llms.txt lists every docs page.

This server only reads the public docs. To change a live site's content, connect to that site's own MCP server instead (its address ends /_api/mcp).`

/**
 * Where to read the docs, and the caller's cookie when that's this same site: on a preview
 * behind Vercel Authentication, the sign-in cookie lets the function read its own site.
 */
interface Source { origin: string, cookie?: string }

const readFrom = ({ origin, cookie }: Source, path: string) =>
  fetch(`${origin}${path}`, { headers: cookie ? { cookie } : {}, redirect: 'manual' })

interface Docs {
  retriever: Retriever
  /** The home page's and Features' passages: the answer to "what is CWA?", whose words are too common to search on. */
  overview: ChatChunk[]
  /** Every docs page's path. Only these, and the pages about CWA, can be read. */
  pages: Set<string>
  /** The pages about CWA (Features, Compare…), as the index's plain text: they have no markdown copy. */
  about: Map<string, { title: string, text: string }>
}

// Kept for the life of the edge instance, and tried again after a failure
const docsByOrigin = new Map<string, Promise<Docs>>()

function loadDocs(source: Source): Promise<Docs> {
  const { origin } = source
  let docs = docsByOrigin.get(origin)
  if (!docs) {
    docs = readFrom(source, '/api/chat-index.json').then(async (response) => {
      if (!response.ok) throw new Error(`The docs index returned ${response.status}`)
      const index = await response.json() as ChatIndex
      const chunks = index.chunks.filter(chunk => chunk.about || isDocsSection(chunk.url))
      const about = new Map<string, { title: string, text: string }>()
      // Not the home page: a bare https://example.com/ would read as it. Search still returns its passages.
      for (const chunk of chunks.filter(chunk => chunk.about && chunk.url !== '/')) {
        const page = about.get(chunk.url) ?? { title: chunk.page, text: '' }
        page.text += `${page.text ? '\n\n' : ''}${chunk.text}`
        about.set(chunk.url, page)
      }
      const pages = new Set(chunks.filter(chunk => !chunk.about).map(chunk => chunk.url.split('#')[0]!))
      const overview = ['/', '/features'].flatMap(url => chunks.filter(chunk => chunk.about && chunk.url === url).slice(0, 2))
      return { retriever: createRetriever(chunks), overview, pages, about }
    })
    docs.catch(() => docsByOrigin.delete(origin))
    docsByOrigin.set(origin, docs)
  }
  return docs
}

async function markdownOf(source: Source, path: string): Promise<string> {
  const response = await readFrom(source, `${path}.md`)
  if (!response.ok || !response.headers.get('content-type')?.includes('markdown')) {
    throw new Error(`${path}.md returned ${response.status}`)
  }
  return response.text()
}

const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] })
const failure = (value: string) => ({ ...text(value), isError: true })
const UNAVAILABLE = 'The CWA docs can\'t be read right now. Try again in a minute.'

/**
 * `https://cwa.rocks/api/routes.md#x`, `/api/routes` and `api/routes/` all name the same page, and
 * so does the current version's own address (`/2.0/api/routes`), as it does on the site.
 */
export function pageAddress(value: string): { path: string, section: string } {
  const [address = '', section = ''] = value.trim().replace(/^https?:\/\/[^/]+/, '').split('#')
  const plain = `/${address.split('?')[0]!.replace(/^\/+|\/+$/g, '').replace(/\.md$/, '')}`
  const current = `/${currentChannel().id}/`
  const path = plain.startsWith(current) ? plain.slice(current.length - 1) : plain
  return { path, section }
}

/** For an address in a version this server doesn't read, such as `/edge/api/routes`: what to do instead. */
function otherVersion(origin: string, path: string): string | undefined {
  const channel = liveChannels().find(({ id }) => id !== currentChannel().id && path.startsWith(`/${id}/`))
  if (!channel) return undefined
  const plain = path.slice(channel.id.length + 1)
  return `This server reads the ${currentChannel().label} docs, not ${channel.label}. Read ${plain} instead, or open ${origin}${versionPath(plain, channel)} for the ${channel.label} page.`
}

function passages(origin: string, chunks: ChatChunk[]): string {
  return chunks.map(chunk => `## ${sourceTitle(chunk)}\n${origin}${chunk.url}\n\n${chunk.text}`).join('\n\n---\n\n')
}

function createServer(source: Source): McpServer {
  const { origin } = source
  const server = new McpServer(
    { name: 'cwa-developer', title: 'CWA Developer', version: '1.0.0', websiteUrl: origin },
    // listChanged is off because the tools never change, so clients don't hold a stream open to hear about it
    { instructions: INSTRUCTIONS.replace('ORIGIN', origin), capabilities: { tools: { listChanged: false } } }
  )
  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

  server.registerTool('get_site_guide', {
    title: 'Plan a CWA site',
    description: 'How to plan a CWA website and design its parts well. Call it before planning a site, or before designing a component or page type. It says what to ask the person, how to choose between a page type, a component, a style and a UI variant, what to reuse before writing code, how to keep components simple and reusable, and how to write a brief.',
    inputSchema: z.object({}),
    annotations
  }, async () => {
    try {
      return text(await markdownOf(source, GUIDE_PATH))
    } catch (error) {
      console.error('[mcp]', error)
      return failure(UNAVAILABLE)
    }
  })

  server.registerTool('search_docs', {
    title: 'Search the CWA docs',
    description: 'Search the CWA documentation, and the pages about CWA: what it is, who it\'s for, its features and how it compares. Returns the best matching passages, each with its address. Use CWA\'s own words where you know them (component group, page data, page template, publishable, UI variant). A passage is plain text and can leave code out: call read_page before you write code from it.',
    inputSchema: z.object({ query: z.string().min(2).max(300).describe('A few keywords, such as "restrict component group" or "useCwaResourceModel"') }),
    annotations
  }, async ({ query }) => {
    try {
      const { retriever, overview } = await loadDocs(source)
      // "What is CWA?" has nothing to search on once its common words are gone
      const found = tokenize(query).length
        ? retriever.search(query, { maxChars: MCP_LIMITS.searchChars, limit: MCP_LIMITS.searchResults })
        : overview
      return text(found.length ? passages(origin, found) : `Nothing in the docs matches "${query}". Try other words, or read ${origin}/llms.txt for the list of pages.`)
    } catch (error) {
      console.error('[mcp]', error)
      return failure(UNAVAILABLE)
    }
  })

  server.registerTool('read_page', {
    title: 'Read a CWA docs page',
    description: 'Read one CWA docs page as markdown, with its code, or the text of a page about CWA such as /features. Give an address from search_docs or llms.txt. End it with #section to read only that section.',
    inputSchema: z.object({ page: z.string().min(2).max(300).describe('A docs address, such as "/guides/your-first-component" or "/api/routes#redirects"') }),
    annotations
  }, async ({ page }) => {
    const { path, section } = pageAddress(page)
    try {
      const { pages, about } = await loadDocs(source)
      const aboutPage = about.get(path)
      if (aboutPage) {
        return text(`# ${aboutPage.title}\n${origin}${path}\n\nThe text of this page about CWA, without its pictures or layout.\n\n${aboutPage.text}`)
      }
      if (!pages.has(path)) {
        return failure(otherVersion(origin, path) ?? `There's no docs page at ${path}. Use search_docs to find it, or read ${origin}/llms.txt for the list of pages.`)
      }
      const markdown = await markdownOf(source, path)
      const part = section ? sectionOf(markdown, section) : markdown
      const sections = () => sectionsOf(markdown).map(({ title, id, level }) => `${'  '.repeat(level - 2)}- ${title}: ${path}#${id}`).join('\n')
      if (part === undefined) {
        return failure(`${path} has no section "${section}". Its sections:\n\n${sections()}`)
      }
      if (part.length > MCP_LIMITS.pageChars) {
        return text(`${part.slice(0, part.indexOf('\n## ') > 0 ? Math.min(part.indexOf('\n## '), 4000) : 4000)}\n\nThis is too long to read at once. Call read_page with one of its sections:\n\n${sections()}`)
      }
      return text(part)
    } catch (error) {
      console.error('[mcp]', error)
      return failure(UNAVAILABLE)
    }
  })

  return server
}

// ---------------------------------------------------------------------------
// Rate limit: requests in the last minute per IP, in the edge instance's memory

const windows = new Map<string, { start: number, count: number }>()

export function mcpRateLimited(ip: string, now = Date.now()): boolean {
  const window = windows.get(ip)
  if (!window || now - window.start >= 60_000) {
    if (windows.size > 5000) windows.clear()
    windows.set(ip, { start: now, count: 1 })
    return false
  }
  window.count++
  return window.count > MCP_LIMITS.perMinute
}

// Public and read-only, with no cookies or sign-in, so any website's MCP client may call it
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID',
  'Access-Control-Max-Age': '86400'
}

function withHeaders(response: Response): Response {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(CORS)) headers.set(name, value)
  headers.set('Cache-Control', 'no-store')
  headers.set('X-Content-Type-Options', 'nosniff')
  return new Response(response.body, { status: response.status, headers })
}

export async function handleMcpRequest(request: Request, env: McpEnv = {}): Promise<Response> {
  if (request.method === 'OPTIONS') return withHeaders(new Response(null, { status: 204 }))
  if (mcpRateLimited(clientIp(request))) {
    return withHeaders(Response.json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Too many requests. Wait a minute.' } }, { status: 429, headers: { 'Retry-After': '60' } }))
  }
  const source: Source = env.docsOrigin
    ? { origin: env.docsOrigin }
    : { origin: new URL(request.url).origin, cookie: request.headers.get('cookie') ?? undefined }
  const handler = createMcpHandler(() => createServer(source), {
    maxRequestBodySize: MCP_LIMITS.requestBytes,
    // Nothing here ever changes while a client is connected
    maxSubscriptions: 1,
    onerror: error => console.warn('[mcp]', error.message)
  })
  return withHeaders(await handler.fetch(request))
}
