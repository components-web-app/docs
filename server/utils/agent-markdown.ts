import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { queryCollection } from '@nuxt/content/server'
import { setResponseHeader } from 'h3'
import type { H3Event } from 'h3'
import { isDocsSection } from '#shared/docs-versions'

/**
 * The docs as plain markdown for AI agents: each page at its address plus `.md`
 * (server/middleware/agent-markdown.ts), and llms-full.txt and its parts by section.
 * Built from each page's source, so code blocks keep their language and file name,
 * which the search sections lose.
 */

/** The parts of llms-full.txt: a file per group of docs sections. */
export const LLMS_PARTS = [
  { file: 'llms-basics.txt', title: 'Getting started, guides and core concepts', sections: ['getting-started', 'guides', 'core-concepts'] },
  { file: 'llms-api.txt', title: 'The API bundle (Symfony)', sections: ['api'] },
  { file: 'llms-nuxt.txt', title: 'The Nuxt module', sections: ['nuxt-module', 'extending-the-cwa'] },
  { file: 'llms-deployment.txt', title: 'Deployment', sections: ['deployment'] }
] as const

// Callouts that only describe an image or video still to be made: nothing for an agent to read
const PLACEHOLDER = /^::callout\{[^}]*icon="i-heroicons-(?:photo|video-camera)"/
// Components that are only page furniture
const DROPPED = new Set(['u-button', 'release-notes'])
// Components whose text is the point: kept, as a quote
const QUOTED = new Set(['callout', 'collapsible', 'card'])

/** A docs link as the agent's copy: absolute, and to the page's `.md` when it's a docs page. */
function agentLink(target: string, siteUrl: string): string {
  if (!target.startsWith('/') || target.startsWith('//')) {
    return target
  }
  const [path = '', hash] = target.split('#')
  if (!path || path === '/' || !isDocsSection(path) || /\.\w+$/.test(path)) {
    return `${siteUrl}${target}`
  }
  return `${siteUrl}${path.replace(/\/$/, '')}.md${hash ? `#${hash}` : ''}`
}

/** One page's markdown source as an agent reads it, without front matter or the site's components. */
export function agentMarkdown(source: string, page: { title?: string, description?: string, path?: string }, siteUrl: string): string {
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, '')
  const out: string[] = [`# ${page.title ?? ''}`, '']
  if (page.description) {
    out.push(`> ${page.description}`, '')
  }
  out.push(`Page: ${siteUrl}${page.path}`, '')

  // Open components, innermost last: what to do with each one's lines
  const open: Array<'drop' | 'quote' | 'keep'> = []
  let fence = ''
  let props = false
  let opened = false
  for (const line of body.split('\n')) {
    const fenceMark = line.match(/^\s*(`{3,}|~{3,})/)?.[1]
    if (fence) {
      if (fenceMark && fenceMark[0] === fence[0] && fenceMark.length >= fence.length && !line.trim().slice(fenceMark.length).trim()) {
        fence = ''
      }
      emit(line.replace(/\s*(?:\/\/|#|<!--)\s*\[!code [^\]]*\](?:\s*-->)?/g, ''))
      continue
    }
    if (props) {
      props = line.trim() !== '---'
      continue
    }
    if (opened && line.trim() === '---') {
      props = true
      opened = false
      continue
    }
    opened = false
    const opening = line.match(/^\s*(:{2,})([a-z-]+)(\{.*\})?\s*$/)
    if (opening) {
      opened = true
      const name = opening[2]!
      const parent = open.at(-1)
      open.push(parent === 'drop' || PLACEHOLDER.test(line.trim()) || DROPPED.has(name) ? 'drop' : QUOTED.has(name) ? 'quote' : 'keep')
      continue
    }
    if (/^\s*:{2,}\s*$/.test(line)) {
      open.pop()
      continue
    }
    if (fenceMark) {
      fence = fenceMark
      // ```ts [nuxt.config.ts] → ```ts title="nuxt.config.ts"
      emit(line.replace(/^(\s*[`~]{3,}\w*)\s*\[([^\]]+)\]/, '$1 title="$2"'))
      continue
    }
    emit(line
      // Links and images: absolute, and to the .md copy of a docs page
      .replace(/(!?\[[^\]]*\])\(([^)\s]+)\)(\{[^}]*\})?/g, (_, text, target) => `${text}(${agentLink(target, siteUrl)})`))
  }
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`

  function emit(line: string) {
    if (open.includes('drop')) {
      return
    }
    out.push(open.includes('quote') ? (line.trim() ? `> ${line}` : '>') : line)
  }
}

interface DocsPage { title?: string, description?: string, path?: string, stem?: string }

/** The current version's docs pages, in sidebar order (the numbered folders and files). */
export async function agentDocsPages(event: H3Event): Promise<DocsPage[]> {
  const pages = await queryCollection(event, 'docs')
    .where('extension', '=', 'md')
    .select('title', 'description', 'path', 'stem')
    .all() as DocsPage[]
  return pages.sort((a, b) => (a.stem ?? '').localeCompare(b.stem ?? '', 'en', { numeric: true }))
}

/**
 * The folder the current version's markdown is in, as shared/docs-sources.ts lays it out. From
 * the working directory, because the server bundle doesn't sit beside the source: these files
 * are made only while the site is built (and by the dev server).
 */
function sourceFolder(): string {
  const { channel } = docsSite()
  return channel.kind === 'edge'
    ? join(process.cwd(), 'content')
    : join(process.cwd(), '.data', 'docs-versions', channel.id, 'content')
}

/** One page's agent markdown, read from its source file. */
export async function agentPage(page: DocsPage, siteUrl: string): Promise<string> {
  const source = await readFile(join(sourceFolder(), `${page.stem}.md`), 'utf8')
  return agentMarkdown(source, page, siteUrl)
}

/** The text of llms-full.txt's parts: each page's markdown, in order, between rules. */
export async function agentPagesText(pages: DocsPage[], siteUrl: string): Promise<string[]> {
  const texts = await Promise.all(pages.map(page => agentPage(page, siteUrl)))
  return texts.flatMap(text => [text, '---', ''])
}

/** One of llms-full.txt's parts (LLMS_PARTS): its sections' pages as markdown. */
export async function llmsPart(event: H3Event, file: typeof LLMS_PARTS[number]['file']): Promise<string> {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const part = LLMS_PARTS.find(candidate => candidate.file === file)!
  const { siteUrl, versionLine } = docsSite()
  const pages = (await agentDocsPages(event)).filter(page => (part.sections as readonly string[]).includes(page.path?.split('/')[1] ?? ''))
  return [
    `# CWA (Components Web App) — ${part.title}`,
    '',
    `> Part of ${siteUrl}/llms-full.txt. The index of every page is ${siteUrl}/llms.txt.`,
    ...(versionLine ? [versionLine] : []),
    '',
    '---',
    '',
    ...await agentPagesText(pages, siteUrl)
  ].join('\n')
}
