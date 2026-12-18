import { setResponseHeader } from 'h3'

/**
 * /robots.txt: allow everything and point crawlers at the sitemap. Prerendered.
 * Docs versions that aren't current (shared/docs-versions.ts) aren't in the sitemap: their
 * pages carry `noindex`, and crawlers must still be allowed to read them to see it.
 */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const { siteUrl } = docsSite()
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    ''
  ].join('\n')
})
