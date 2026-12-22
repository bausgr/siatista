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
