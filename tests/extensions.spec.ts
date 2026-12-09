import { test, expect } from '@playwright/test'

test('extensions and themes - the list comes from content/extensions.yml, and the Product menu links the page', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  const response = await page.goto('/extensions-and-themes')
  expect(response?.status()).toBe(200)
  await page.waitForLoadState('networkidle')
  expect(errors).toHaveLength(0)

  await expect(page.locator('h1')).toContainText('Add a feature.')
  const available = page.locator('#available')
  await expect(available.getByRole('heading', { level: 3, name: 'Themes' })).toBeVisible()
  await expect(available.getByRole('heading', { level: 3, name: 'Extensions' })).toBeVisible()
  await expect(available.getByRole('heading', { level: 4, name: 'Base' })).toBeVisible()
  await expect(available.getByRole('link', { name: 'E-commerce on GitHub' })).toHaveAttribute('href', /github\.com\/components-web-app\/extensions/)
  // Every card says what it needs, and the command that adds it
  const cards = available.locator('.xcards li')
  expect(await cards.count()).toBeGreaterThan(0)
  for (const card of await cards.all()) {
    await expect(card.locator('dd')).not.toBeEmpty()
    await expect(card.locator('.add code')).toContainText('npx -p create-cwa cwa add ')
  }
  await expect(available.getByRole('button', { name: 'Copy the command that adds Opayo payments' })).toBeVisible()

  // Three code samples, each with its lines
  await expect(page.locator('.xsteps .cb')).toHaveCount(3)
  await expect(page.locator('.xsteps .cb code > span').first()).toBeVisible()

  // The header's Product menu has the page
  await page.getByRole('button', { name: 'Product' }).click()
  await expect(page.locator('.menu-panel').getByRole('link', { name: /Extensions & Themes/ })).toBeVisible()
})
