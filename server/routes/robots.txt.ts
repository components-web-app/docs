import { setResponseHeader } from 'h3'

/**
 * /robots.txt: allow every page and point crawlers at the sitemap. Prerendered.
 * The API Bundle docs are under /api/ too, so only the site's own endpoints there are disallowed
 * (server/api): `$` ends the address, so a docs page that starts the same way is still allowed.
 * Docs versions that aren't current (shared/docs-versions.ts) aren't in the sitemap: their
 * pages carry `noindex`, and crawlers must still be allowed to read them to see it.
 */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  const { siteUrl } = docsSite()
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/*.json$',
    'Disallow: /api/chat$',
    'Disallow: /api/contact$',
    'Disallow: /api/usage$',
    'Disallow: /api/quiz/',
    'Disallow: /api/search/',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    ''
  ].join('\n')
})
