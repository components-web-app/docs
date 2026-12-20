import { test, expect } from '@playwright/test'

const DOCS = 'https://cwa.rocks'

async function sitemapPaths(request: import('@playwright/test').APIRequestContext) {
  const xml = await (await request.get('/sitemap.xml')).text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]!.replace(DOCS, '') || '/')
}

test('sitemap - every address is a page', async ({ request }) => {
  const paths = await sitemapPaths(request)
  expect(paths.length).toBeGreaterThan(100)
  expect(paths).toContain('/accessibility/report')
  for (const path of paths) {
    expect((await request.get(path)).status(), path).toBe(200)
  }
})

test('robots.txt - blocks no page in the sitemap, and blocks the site\'s own endpoints', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  const rules = [...robots.matchAll(/^Disallow: (.+)$/gm)]
    .map(match => new RegExp(`^${match[1]!.replace(/[.?+()[\]{}|\\^]/g, '\\$&').replace(/\*/g, '.*')}`))
  const blocked = (path: string) => rules.some(rule => rule.test(path))
  expect((await sitemapPaths(request)).filter(blocked)).toEqual([])
  for (const path of ['/api/chat', '/api/chat-index.json', '/api/search.json', '/api/quiz/config.json']) {
    expect(blocked(path), path).toBe(true)
  }
})
