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
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    // Every page has a description of its own: a YAML value with ': ' in it becomes [object Object]
    const description = (await response.text()).match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/)?.[1] ?? ''
    expect(description.length > 20 && !description.includes('[object'), `${path}: ${description}`).toBe(true)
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

// The docs for AI agents: llms.txt, its parts, and each page as markdown (server/utils/agent-markdown.ts)
test('llms.txt - names every docs page in the sitemap, as its markdown copy', async ({ request }) => {
  const llms = await (await request.get('/llms.txt')).text()
  expect(llms).toMatch(/^## Start Here$/m)
  expect(llms).toMatch(/^## Optional$/m)
  const linked = new Set([...llms.matchAll(/\]\(https:\/\/cwa\.rocks([^)]+)\.md\)/g)].map(match => match[1]))
  const docs = (await sitemapPaths(request)).filter(path => /^\/(getting-started|guides|core-concepts|api|nuxt-module|extending-the-cwa|deployment)(\/|$)/.test(path))
  expect(docs.length).toBeGreaterThan(100)
  expect(docs.filter(path => !linked.has(path))).toEqual([])
  for (const path of linked) {
    const copy = await request.get(`${path}.md`)
    expect(copy.status(), path).toBe(200)
    const text = await copy.text()
    expect(text.startsWith('# '), path).toBe(true)
    // None of the site's own components, and no image placeholders
    expect(text, path).not.toMatch(/^\s*:{2,}[a-z]/m)
    expect(text, path).not.toContain('i-heroicons-photo')
  }
})

test('llms-full.txt - is the four parts, and keeps code blocks', async ({ request }) => {
  const full = await (await request.get('/llms-full.txt')).text()
  for (const part of ['llms-basics.txt', 'llms-api.txt', 'llms-nuxt.txt', 'llms-deployment.txt']) {
    const response = await request.get(`/${part}`)
    expect(response.status(), part).toBe(200)
    const text = await response.text()
    const pages = [...text.matchAll(/^Page: (\S+)$/gm)].map(match => match[1])
    expect(pages.length, part).toBeGreaterThan(5)
    for (const page of pages) {
      expect(full, `${part} ${page}`).toContain(`Page: ${page}\n`)
    }
  }
  expect(full).toContain('```bash\ndocker compose exec app pnpm exec cwa make:component\n```')
})

test('docs pages - link their markdown copy and llms.txt', async ({ page }) => {
  await page.goto('/guides/your-first-component')
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute('href', 'https://cwa.rocks/guides/your-first-component.md')
  await expect(page.locator('link[rel="alternate"][title="llms.txt"]')).toHaveAttribute('href', 'https://cwa.rocks/llms.txt')
  await expect(page.locator('footer a[href="/llms.txt"]')).toBeVisible()
})
