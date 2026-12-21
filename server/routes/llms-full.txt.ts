import { queryCollection } from '@nuxt/content/server'
import { setResponseHeader } from 'h3'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const { siteUrl: SITE_URL, versionLine } = docsSite()

  // Marketing/landing pages (content/*.yml) — structured YAML, not markdown, so
  // they carry the "what is CWA and who is it for" copy the docs never state.
  const marketing = await queryCollection(event, 'pages').order('path', 'ASC').all()

  const lines: string[] = [
    '# CWA (Components Web App) — Full Documentation',
    '',
    `> Generated automatically from ${SITE_URL}`,
    ...(versionLine ? [versionLine] : []),
    `> For a structured index see ${SITE_URL}/llms.txt. Each section is also in its own file: ${LLMS_PARTS.map(part => part.file).join(', ')}.`,
    '',
    '---',
    ''
  ]

  // Product/overview pages first — they answer "what is this and is it for me?",
  // which the reference docs assume you already know.
  for (const page of marketing) {
    const body = marketingPageToText(page as unknown as Record<string, unknown>)
    if (!body.length) continue

    lines.push(`# ${page.title}`)
    if (page.description) lines.push(`> ${page.description}`)
    lines.push(`URL: ${SITE_URL}${page.path}`, '')
    lines.push(...body)
    lines.push('---', '')
  }

  // Then every docs page as markdown, in sidebar order: the same text as the parts (LLMS_PARTS)
  lines.push(...await agentPagesText(await agentDocsPages(event), SITE_URL))

  return lines.join('\n')
})
