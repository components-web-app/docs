import { test, expect } from '@playwright/test'
import { NEW_TAB_TEXT } from '../shared/external-links.ts'

// Every link to another website opens in a new tab and says so to screen readers (app/plugins/external-links.client.ts)
for (const path of ['/', '/built-for/developers', '/getting-started/installation']) {
  test(`external links - ${path} opens every other website in a new tab`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const links = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')]
      .filter((link) => {
        try {
          const url = new URL(link.getAttribute('href')!, location.href)
          return /^https?:$/.test(url.protocol) && /^(?:https?:)?\/\//.test(link.getAttribute('href')!.trim())
            && url.host !== location.host && !/(^|\.)cwa\.rocks$/.test(url.hostname) && url.hostname !== 'cwa-docs-edge.vercel.app'
        } catch {
          return false
        }
      })
      .map(link => ({
        href: link.href,
        target: link.target,
        rel: link.rel,
        note: link.querySelector(':scope > .new-tab-note')?.textContent ?? '',
        label: link.getAttribute('aria-label')
      })))
    expect(links.length, `no external links on ${path}`).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.target, link.href).toBe('_blank')
      expect(link.rel.split(' '), link.href).toEqual(expect.arrayContaining(['noopener', 'noreferrer']))
      expect(link.note, link.href).toBe(NEW_TAB_TEXT)
      if (link.label) expect(link.label, link.href).toContain(NEW_TAB_TEXT)
    }
    // A same-site link is left alone
    const own = page.locator('header a[href="/"]').first()
    await expect(own).not.toHaveAttribute('target', '_blank')
  })
}
