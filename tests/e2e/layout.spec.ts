import { expect, test, type Page } from '@playwright/test'

const CATEGORIES = ['mansions', 'churches', 'tradition', 'museums', 'monuments', 'snapshots']
const MONUMENT = '/en/mansions/patronas-tatis-residence'

/** Largest factor by which any photo in the page body is drawn bigger than its file. */
function largestScale(page: Page) {
  return page.locator('main ul img').evaluateAll(async (imgs) => {
    let worst = 0
    for (const img of imgs as HTMLImageElement[]) {
      img.loading = 'eager'
      await img.decode()
      const x = img.clientWidth / img.naturalWidth
      const y = img.clientHeight / img.naturalHeight
      worst = Math.max(worst, getComputedStyle(img).objectFit === 'cover' ? Math.max(x, y) : Math.min(x, y))
    }
    return worst
  })
}

for (const width of [600, 1000]) {
  test(`no category photo is enlarged at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const category of CATEGORIES) {
      await page.goto(`/en/${category}`, { waitUntil: 'networkidle' })
      expect(await largestScale(page), category).toBeLessThanOrEqual(1.01)
    }
  })
}

for (const path of ['/de/herrenhaeuser', '/de/momentaufnahmen', '/fr/maisons-de-maitre', '/el/ekklisies']) {
  test(`title fits at 320px on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path, { waitUntil: 'networkidle' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    expect(await page.locator('h1').evaluate(h => h.scrollWidth <= h.clientWidth)).toBe(true)
  })
}

test('viewer button labels fit at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/el/archontika/oikia-patrona-tati', { waitUntil: 'networkidle' })
  await page.locator('main ul button').first().click()
  const fits = await page.getByRole('dialog').locator('button').evaluateAll(buttons => buttons.map((b) => {
    const dialog = b.closest('dialog')!.getBoundingClientRect()
    const box = b.getBoundingClientRect()
    return b.scrollWidth <= b.clientWidth && box.left >= dialog.left && box.right <= dialog.right
  }))
  expect(fits).toEqual([true, true, true])
})

test('labels tell people what they will get', async ({ page }) => {
  await page.goto(MONUMENT, { waitUntil: 'networkidle' })
  await expect(page.getByRole('link', { name: 'GR Ελληνικά' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open photo 2 of 3: Patronas-Tatis residence' })).toBeVisible()
  await expect(page.locator('#category-nav a[aria-current="true"]')).toHaveText('Mansions')
  await expect(page.locator('.nuxt-route-announcer, [aria-live="polite"]').first()).toBeAttached()
  await page.goto('/en/mansions')
  await expect(page.locator('#category-nav a[aria-current="page"]')).toHaveText('Mansions')
})

test('the home introduction is one centred pale band', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/en')
  const intro = page.locator('main section').nth(1)
  await expect(intro.locator('[aria-hidden="true"]')).toHaveCount(0)
  await expect(intro.getByRole('heading')).toHaveCSS('text-align', 'center')
  const [band, hero] = await Promise.all([intro.locator('> div').first().boundingBox(), page.locator('main section').first().boundingBox()])
  expect(Math.round(band!.width)).toBe(Math.round(hero!.width))
})

test('cards and captions are centred on a gradient', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/en/mansions')
  await expect(page.locator('main ul li span').first()).toHaveCSS('text-align', 'center')
  await expect(page.locator('main ul li').first()).toHaveCSS('background-image', /linear-gradient/)
  // 17 mansions leave two cards in the last row: equal space on both sides
  const gaps = await page.locator('main ul').evaluate((ul) => {
    const items = [...ul.children].map(li => li.getBoundingClientRect())
    const last = items.filter(r => Math.abs(r.top - items.at(-1)!.top) < 1)
    const box = ul.getBoundingClientRect()
    return [last[0]!.left - box.left, box.right - last.at(-1)!.right]
  })
  expect(Math.abs(gaps[0]! - gaps[1]!)).toBeLessThan(2)
  await page.goto(MONUMENT)
  await expect(page.locator('main figcaption').first()).toHaveCSS('text-align', 'center')
  await expect(page.locator('main figure').first()).toHaveCSS('background-image', /linear-gradient/)
})

test('every language shows the copyright line', async ({ page }) => {
  for (const locale of ['el', 'en', 'de', 'fr']) {
    await page.goto(`/${locale}`)
    await expect(page.locator('footer')).toContainText('© 2026 by Chris Vasdaris')
  }
})

test('viewer icon buttons sit top right, middle left and middle right', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(MONUMENT, { waitUntil: 'networkidle' })
  await page.locator('main ul button').first().click()
  const viewer = page.getByRole('dialog')
  const button = (name: string) => viewer.getByRole('button', { name, exact: true })
  for (const name of ['Previous', 'Next', 'Close']) {
    await expect(button(name).locator('svg')).toHaveCount(1)
    await expect(button(name)).toHaveText('')
  }
  const [dialog, image, close, prev, next] = await Promise.all(
    [viewer, viewer.locator('img'), button('Close'), button('Previous'), button('Next')].map(async l => (await l.boundingBox())!),
  )
  expect(close!.x + close!.width).toBeGreaterThan(dialog!.x + dialog!.width - 24)
  expect(close!.y).toBeLessThan(dialog!.y + 24)
  const middle = image!.y + image!.height / 2
  for (const side of [prev!, next!]) expect(Math.abs(side.y + side.height / 2 - middle)).toBeLessThan(2)
  expect(prev!.x).toBeLessThan(dialog!.x + 24)
  expect(next!.x + next!.width).toBeGreaterThan(dialog!.x + dialog!.width - 24)
  await button('Next').click()
  await expect(viewer).toContainText('2 of 3')
  await button('Close').click()
  await expect(viewer).toBeHidden()
})
