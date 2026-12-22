import { expect, test } from '@playwright/test'

const HERO = { el: 'Γνωρίστε τη Σιάτιστα', en: 'Get to know Siatista', de: 'Siatista entdecken', fr: 'Découvrez Siatista' }

for (const [locale, heading] of Object.entries(HERO)) {
  test(`home in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`)
    await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${locale}`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await expect(page.locator('#category-nav a')).toHaveCount(6)
  })
}

test('the root redirects to Greek', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/el$/)
})

test('switching language keeps the monument', async ({ page }) => {
  await page.goto('/en/mansions/patronas-tatis-residence')
  await page.getByRole('link', { name: 'Deutsch' }).click()
  await expect(page).toHaveURL(/\/de\/herrenhaeuser\/haus-patrona-tati$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Haus Patrona-Tati')
})

test('the viewer wraps, closes and returns focus', async ({ page }) => {
  await page.goto('/en/mansions/patronas-tatis-residence', { waitUntil: 'networkidle' })
  const opener = page.getByRole('button', { name: /^Open photo/ }).nth(2)
  await opener.click()
  const viewer = page.getByRole('dialog')
  await expect(viewer).toContainText('3 of 3')
  await page.keyboard.press('ArrowRight')
  await expect(viewer).toContainText('1 of 3')
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await expect(opener).toBeFocused()
})

test('photos load and are never enlarged', async ({ page }) => {
  await page.goto('/en/mansions', { waitUntil: 'networkidle' })
  for (const img of await page.locator('main img').all()) {
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)
    expect(await img.evaluate((e: HTMLImageElement) => e.clientWidth <= e.naturalWidth)).toBe(true)
  }
})

test('an unknown address shows a localized 404', async ({ page }) => {
  const response = await page.goto('/fr/nulle-part')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page introuvable')
})

test('the reserved word categories is not a category page', async ({ page }) => {
  expect((await page.goto('/en/categories'))?.status()).toBe(404)
})
