import { queryCollection } from '@nuxt/content/server'
import { setResponseHeader } from 'h3'

// A docs page's address plus .md: the page as plain markdown, for AI agents (server/utils/agent-markdown.ts).
// The build writes one for every page of the current version (app/pages/[...slug].vue › prerenderRoutes).
export default defineEventHandler(async (event) => {
  const address = event.path.split('?')[0] ?? ''
  if (!address.endsWith('.md')) {
    return
  }
  const path = decodeURIComponent(address.slice(0, -'.md'.length)) || '/'
  const page = await queryCollection(event, 'docs')
    .where('extension', '=', 'md')
    .path(path)
    .select('title', 'description', 'path', 'stem')
    .first()
  if (!page) {
    return
  }
  setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  return agentPage(page, docsSite().siteUrl)
})
