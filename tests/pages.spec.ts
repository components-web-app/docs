import { test, expect } from '@playwright/test'
import { vipRoute } from '../shared/vip.ts'

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/features', name: 'features' },
  { path: '/built-for/developers', name: 'developers' },
  { path: '/built-for/agencies', name: 'agencies' },
  { path: '/built-for/content-managers', name: 'content-managers' },
  { path: '/compare', name: 'compare' },
  { path: '/privacy', name: 'privacy' },
  { path: '/getting-started', name: 'getting-started' },
  { path: '/getting-started/installation', name: 'installation' },
  { path: '/guides/your-first-layout', name: 'your-first-layout' },
  { path: '/guides/your-first-component', name: 'your-first-component' }
]

for (const route of ROUTES) {
  test(`${route.name} - loads without error`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', message => /hydration/i.test(message.text()) && errors.push(message.text()))
    page.on('pageerror', err => errors.push(err.message))

    const response = await page.goto(route.path)
    expect(response?.status()).toBe(200)

    // Wait for hydration
    await page.waitForLoadState('networkidle')
    expect(errors, `Console errors on ${route.path}: ${errors.join(', ')}`).toHaveLength(0)
  })
}

test('home - the hero clip plays, and the clips below wait for a scroll', async ({ page }) => {
  const clips: string[] = []
  page.on('request', request => request.url().endsWith('.mp4') && clips.push(request.url()))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('h1')).toContainText('Clients edit their content.')
  expect(new Set(clips).size).toBe(1)
})

test('home - a real site can be picked', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const button = page.getByRole('button', { name: 'Show SRNT-E on the screen' })
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: 'Visit SRNT-E' })).toBeVisible()
})

test('home - the client brief plays once, and comes from the Features page', async ({ browser, baseURL }) => {
  // With less motion it's finished from the start
  const calm = await browser.newPage({ baseURL, reducedMotion: 'reduce' })
  await calm.goto('/')
  await calm.waitForLoadState('networkidle')
  const finished = calm.locator('.steps .flood')
  await expect(finished.locator('.brief.ended')).toHaveCount(1)
  await expect(finished.getByRole('button', { name: /client brief/ })).toHaveCount(0)
  await calm.goto('/features')
  const total = await calm.locator('.fl li').count()
  await calm.close()

  const page = await browser.newPage({ baseURL })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const flood = page.locator('.steps .flood')
  await expect(flood.locator('h2')).toHaveText(`You make the components. ${total} things off your plate.`)
  await expect(flood.locator('.brief.ended')).toHaveCount(0)
  // Every line is in the list from the start, for screen readers
  expect(await flood.locator('.brief-lines li').count()).toBeGreaterThanOrEqual(20)
  await flood.scrollIntoViewIfNeeded()
  const button = flood.getByRole('button', { name: 'Pause: the client brief' })
  await expect(button).toBeVisible()
  await expect(flood.locator('.brief.ended')).toHaveCount(1, { timeout: 15000 })
  await expect(flood.locator('.count')).toHaveText(String(total))
  await expect(flood.getByRole('button', { name: 'Replay: the client brief' })).toBeVisible()
  // Then the list scrolls, from the keyboard too, and the developer's part is still in view
  const list = flood.getByRole('region', { name: /client brief/ })
  await expect(list).toHaveAttribute('tabindex', '0')
  expect(await list.evaluate(element => element.scrollHeight > element.clientHeight && element.scrollTop > 0)).toBe(true)
  // The developer's two lines came in last, unticked, and are in view in the list
  await expect(flood.locator('.brief-lines li').last()).toHaveClass(/yours/)
  await expect(flood.locator('.brief-lines li.yours.done')).toHaveCount(0)
  expect(await list.evaluate((element) => {
    const last = element.querySelector('li:last-child')!.getBoundingClientRect()
    return last.bottom <= element.getBoundingClientRect().bottom + 1
  })).toBe(true)
  await expect(flood.getByRole('link', { name: 'See all the features' })).toBeVisible()
  await page.close()
})

test('home - the dotted line keeps clear of the words, buttons and code', async ({ page }) => {
  const near = () => page.evaluate(() => {
    const things = [...document.querySelectorAll('.home-page :is(h1, h2, p, .go a, button, .steps .who > a, .cb, .more)')]
      .map(thing => ({ name: `${thing.tagName} ${thing.textContent?.trim().slice(0, 30)}`, ...thing.getBoundingClientRect().toJSON() }))
      .filter(thing => thing.width)
    const marks = [...document.querySelectorAll('.line-art > *')].map(mark => mark.getBoundingClientRect())
    const hits = marks.flatMap(mark => things
      .filter(thing => Math.hypot(Math.max(thing.left - mark.right, mark.left - thing.right, 0), Math.max(thing.top - mark.bottom, mark.top - thing.bottom, 0)) < 16)
      .map(thing => thing.name))
    return { marks: marks.length, hits: [...new Set(hits)] }
  })
  const sizes = [[1024, 768], [1280, 800], [1440, 900], [1800, 1100], [2560, 1300]] as const
  for (const fresh of [true, false]) {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      if (fresh) {
        await page.goto('/')
        await page.waitForLoadState('networkidle')
      }
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(300)
      const { marks, hits } = await near()
      expect(marks).toBeGreaterThan(100)
      expect(hits, `${width} wide${fresh ? '' : ', after a resize'}`).toEqual([])
    }
  }
  // Phones have no line
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.line-art > *')).toHaveCount(0)
})

test('home - the dotted line follows a live resize, and every arrow meets its step', async ({ page }) => {
  // Each step's heading and each Built for card has an arrow head just above it
  const misses = () => page.evaluate(() => {
    const marks = [...document.querySelectorAll('.line-art > *')].map(mark => mark.getBoundingClientRect())
    const em = parseFloat(getComputedStyle(document.querySelector('.steps')!).fontSize)
    const targets = [...document.querySelectorAll('.steps > section:not(:first-child) h2, .steps .who > a')]
      .map(target => ({ name: target.textContent?.trim().slice(0, 30), box: target.getBoundingClientRect() }))
    return {
      marks: marks.length,
      missed: targets.filter(({ box }) => !marks.some(mark => mark.bottom <= box.top + 2 && mark.bottom >= box.top - em * 3
        && mark.right >= box.left - em * 6 && mark.left <= box.right + em * 6)).map(({ name }) => name)
    }
  })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [1280, 800]] as const) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    await page.waitForTimeout(300)
    const { marks, missed } = await misses()
    if (width < 900) {
      // Stacked layouts and phones have no line
      expect(marks, `${width} wide`).toBe(0)
      continue
    }
    expect(marks, `${width} wide`).toBeGreaterThan(100)
    expect(missed, `${width} wide`).toEqual([])
  }
})

test('home - Built for links to its three pages, with an arrow to each', async ({ page }) => {
  for (const [width, height, part] of [[1440, 900, '.steps'], [390, 844, '.phone']] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const links = page.locator(`${part} .who a`)
    await expect(links).toHaveText(['Developers →', 'Agencies →', 'Content managers →'])
    for (const [index, path] of ['/built-for/developers', '/built-for/agencies', '/built-for/content-managers'].entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', path)
    }
  }
})

test('home - phones get their own order, and one clip plays at a time', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const headings = await page.locator('.phone h2').allInnerTexts()
  expect(headings.map(heading => heading.replace(/\s+/g, ' '))).toEqual([
    'Your client edits the content.',
    'They can’t break your design.',
    'It’s a draft until the day they choose.',
    'One PHP class. One Vue file.',
    'You make the components. 75 things off your plate.',
    'All built with CWA. No two alike.',
    'Built for'
  ])
  await expect(page.locator('.steps')).toBeHidden()
  for (const link of await page.locator('.phone .who a').all()) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(64)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  for (const y of [0, 900, 1500, 2300]) {
    await page.evaluate(top => scrollTo(0, top), y)
    await page.waitForTimeout(800)
    expect(await page.locator('video').evaluateAll(videos => videos.filter(video => !(video as HTMLVideoElement).paused).length)).toBeLessThanOrEqual(1)
  }
})

test('home - readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('.steps').getByText('class Sign extends AbstractComponent')).toBeVisible()
  await expect(page.locator('.steps .flood .brief.ended ol li').first()).toBeAttached()
  await expect(page.locator('.steps .flood .brief-after a')).toBeVisible()
  await context.close()
})

test('developers - the hero stays on a step until one is picked', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/built-for/developers')
  await page.waitForLoadState('networkidle')
  const steps = page.locator('.demo-steps > li > button')
  await expect(steps.first()).toHaveAttribute('aria-expanded', 'true')
  // Its frames play through once, then nothing changes
  await page.waitForTimeout(7000)
  await expect(steps.first()).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.step-code figcaption')).toContainText('base theme · api/src/Entity/Title.php')
  await page.locator('.demo-next').click()
  await expect(steps.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.demo-detail > p')).toHaveText('Title appears in the Add dialog’s Text group, with its icon and description.')
  // The arrow keys, Home and End move along the list
  await steps.nth(1).press('ArrowDown')
  await expect(steps.nth(2)).toHaveAttribute('aria-expanded', 'true')
  await steps.nth(2).press('End')
  await expect(steps.nth(3)).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.step-code code')).toContainText(':max-components="1"')
  await expect(page.locator('.step-code a')).toHaveAttribute('href', 'https://github.com/components-web-app/themes/blob/452ff40/cheese-shop/app/app/cwa/pages/HomePageTemplate.vue')
  await steps.nth(3).press('Home')
  await expect(steps.first()).toHaveAttribute('aria-expanded', 'true')
})

test('developers - on phones the hero steps through with previous and next', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/built-for/developers')
  await page.waitForLoadState('networkidle')
  const bar = page.locator('.demo-bar p')
  await expect(bar).toHaveText('1 of 4 · One line becomes a field')
  await page.getByRole('button', { name: 'Next step' }).click()
  await expect(bar).toHaveText('2 of 4 · Your component, in their menu')
  await page.getByRole('button', { name: 'Previous step' }).click()
  await page.getByRole('button', { name: 'Previous step' }).click()
  await expect(bar).toHaveText('4 of 4 · The server says no too')
})

test('developers - picking a part of the page shows its file, and nothing below moves', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/built-for/developers')
    await page.waitForLoadState('networkidle')
    const height = () => page.locator('section.see').evaluate(section => section.getBoundingClientRect().height)
    const before = await height()
    for (const [name, path] of [['Layout', 'Shop.vue'], ['Data', 'Sign.php'], ['Manager bar', 'admin/Sign.vue']] as const) {
      const tab = page.locator('section.see').getByRole('tab', { name })
      await tab.click()
      await expect(tab).toHaveAttribute('aria-selected', 'true')
      await expect(page.locator('section.see [role=tabpanel].on')).toContainText(path)
      expect(await height()).toBe(before)
    }
    // The arrow keys move between the tabs
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('section.see').getByRole('tab', { name: 'Data' })).toHaveAttribute('aria-selected', 'true')
  }
})

for (const [from, to] of [['/about', '/built-for/developers'], ['/built-for-business', '/built-for/agencies'], ['/why-cwa', '/compare']] as const) {
  test(`${from} redirects to ${to}`, async ({ page }) => {
    await page.goto(from)
    await expect(page).toHaveURL(new RegExp(`${to}$`))
  })
}

test('/vip goes to the home page, for now, and sets no cookies', async ({ page, context }) => {
  expect(vipRoute).toMatchObject({ status: 302, headers: { Location: '/' } })
  for (const path of ['/vip', '/vip/', '/VIP', '/Vip', '/vip/card', '/api/vip']) {
    expect(path).toMatch(new RegExp(vipRoute.src))
  }
  for (const path of ['/vips', '/guides/vip', '/']) {
    expect(path).not.toMatch(new RegExp(vipRoute.src))
  }
  await page.goto('/vip?from=card')
  await expect(page).toHaveURL(/:\d+\/$/)
  expect(await context.cookies()).toEqual([])
})

// Going from any page to any other of the same kind moves nothing in the header. The docs and
// the quiz have the docs bar; the rest have the site's bar.
const PAGE_TYPES = {
  site: ['/', '/features', '/built-for/developers', '/built-for/agencies', '/built-for/content-managers', '/compare', '/privacy'],
  docs: ['/getting-started', '/guides', '/api', '/quiz']
}
for (const [kind, paths] of Object.entries(PAGE_TYPES)) {
  for (const width of [1440, 390]) {
    test(`nav - everything sits in the same place on every ${kind} page at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const places: Record<string, unknown> = {}
      for (const path of paths) {
        await page.goto(path)
        await page.waitForLoadState('networkidle')
        places[path] = await page.evaluate(() => {
          const items = document.querySelectorAll('.site-header, .site-header :is(a, button):not(.docs-menu, .menu-panel a, .sections a), .site-burger')
          return [...items].map((item) => {
            const { x, y, width, height } = item.getBoundingClientRect()
            const name = item.getAttribute('aria-label') ?? (item.tagName === 'HEADER' ? 'header' : item.textContent?.trim())
            return `${name} ${[x, y, width, height].map(value => value.toFixed(1)).join(' ')}`
          })
        })
        expect(places[path], path).toEqual(places[paths[0]!])
        // Our own pages are linked without the domain
        await expect(page.locator('a[href*="//cwa.rocks"]'), path).toHaveCount(0)
      }
    })
  }
}

test('nav - the header menus open, close and move with the keyboard', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  const header = page.locator('header').first()
  for (const name of ['Built for', 'Product', 'Docs']) {
    const button = header.getByRole('button', { name, exact: true })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(header.locator(`#${await button.getAttribute('aria-controls')}`)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toBeFocused()
  }
  const docs = header.getByRole('button', { name: 'Docs', exact: true })
  await docs.press('ArrowDown')
  await expect(page.locator('#menu-docs a').first()).toBeFocused()
  await expect(page.locator('#menu-docs a').first()).toContainText('Getting started')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('#menu-docs a').last()).toContainText('Releases')
  await expect(page.locator('#menu-docs a').last()).toBeFocused()
  // A click elsewhere closes it
  await page.mouse.click(700, 600)
  await expect(docs).toHaveAttribute('aria-expanded', 'false')
})

test('nav - the phone menu shows every group open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/features')
  await page.waitForLoadState('networkidle')
  await page.locator('.site-burger').click()
  const panel = page.locator('#site-panel')
  await expect(panel.locator('.menu-group > b')).toHaveText(['Built for', 'Product', 'Docs', 'Keep up'])
  await expect(panel.locator('details, [aria-expanded]')).toHaveCount(0)
  await expect(panel.getByRole('link', { name: /Content managers/ })).toBeVisible()
  await expect(panel.locator('.panel-foot .main')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.site-burger')).toHaveAttribute('aria-expanded', 'false')
})

test('docs - getting-started renders content', async ({ page }) => {
  await page.goto('/getting-started')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('h1').first()).toBeVisible()
  // Sidebar navigation should be present
  await expect(page.locator('aside').first()).toBeVisible()
})

test('docs - installation page renders content', async ({ page }) => {
  await page.goto('/getting-started/installation')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('h1').filter({ hasText: /install/i })).toBeVisible()
})

// Visual snapshots of the docs. The marketing pages move, so they aren't compared.
for (const route of ROUTES.filter(route => /^\/(getting-started|guides)/.test(route.path))) {
  test(`${route.name} - visual snapshot`, async ({ page }) => {
    await page.goto(route.path)
    await page.waitForLoadState('networkidle')
    // Wait for fonts and images to settle
    await page.waitForTimeout(1000)
    await expect(page).toHaveScreenshot(`${route.name}.png`, {
      fullPage: true,
      maxDiffPixelRatio: 0.02
    })
  })
}
