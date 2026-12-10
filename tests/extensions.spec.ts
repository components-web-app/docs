import { test, expect } from '@playwright/test'
import { parse } from 'yaml'
import { readFileSync } from 'node:fs'

// The list every page is made from
const { items } = parse(readFileSync(new URL('../content/extensions.yml', import.meta.url), 'utf8')) as { items: { slug: string, name: string, status?: string, install: { command: string } }[] }

test('extensions and themes - the overview links each card to its page, and the Product menu links the overview', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  const response = await page.goto('/extensions-and-themes')
  expect(response?.status()).toBe(200)
  await page.waitForLoadState('networkidle')
  expect(errors).toHaveLength(0)

  await expect(page.locator('h1')).toContainText('Add a feature.')
  const available = page.locator('#available')
  // Two groups: what's ready, then what's still being built (an item with a `status`)
  await expect(available.getByRole('heading', { level: 3 })).toHaveText(['Ready to add', 'In the works'])
  const groups = { ready: available.locator('.sub').nth(0), soon: available.locator('.sub').nth(1) }
  // One card per item, in its group, each with one link, to its page
  await expect(available.locator('.ext-card')).toHaveCount(items.length)
  await expect(groups.soon.locator('.ext-card')).toHaveCount(items.filter(item => item.status).length)
  for (const item of items) {
    const card = groups[item.status ? 'soon' : 'ready'].locator('.ext-card', { has: page.getByRole('heading', { level: 4, name: item.name, exact: true }) })
    await expect(card.locator('a')).toHaveCount(1)
    await expect(card.locator('a')).toHaveAttribute('href', `/extensions-and-themes/${item.slug}`)
  }
  await expect(page.locator('.xsteps .cb')).toHaveCount(3)
  await expect(page.locator('.ext-side a[aria-current="page"]')).toHaveText('Overview')

  await page.getByRole('button', { name: 'Product' }).click()
  await expect(page.locator('.menu-panel').getByRole('link', { name: /Extensions & Themes/ })).toBeVisible()
})

for (const item of items) {
  test(`extensions and themes - ${item.slug} has its page, marked in the sidebar`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', err => errors.push(err.message))
    const response = await page.goto(`/extensions-and-themes/${item.slug}`)
    expect(response?.status()).toBe(200)
    await page.waitForLoadState('networkidle')
    expect(errors).toHaveLength(0)
    await expect(page.locator('h1')).toHaveText(item.name)
    for (const name of ['What it adds', 'Install', 'Source']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
    await expect(page.locator('.cmd code')).toHaveText(item.install.command)
    await expect(page.locator('.ext-side a[aria-current="page"]')).toHaveText(item.name)
  })
}

test('extensions and themes - on a phone the sidebar is a Browse menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/extensions-and-themes/${items[0]!.slug}`)
  await page.waitForLoadState('networkidle')
  const browse = page.getByRole('button', { name: 'Browse' })
  await expect(browse).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#ext-side-list')).toBeHidden()
  await browse.click()
  await expect(browse).toHaveAttribute('aria-expanded', 'true')
  await page.locator('#ext-side-list').getByRole('link', { name: items[1]!.name }).click()
  await expect(page).toHaveURL(new RegExp(`/extensions-and-themes/${items[1]!.slug}$`))
  await expect(browse).toHaveAttribute('aria-expanded', 'false')
})
