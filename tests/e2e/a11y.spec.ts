import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const PAGES = ['/el', '/en/mansions', '/en/mansions/patronas-tatis-residence']

async function violations(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  return result.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id}: ${v.nodes[0]?.target}`)
}

for (const width of [1280, 375]) {
  for (const path of PAGES) {
    test(`no serious violations on ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path, { waitUntil: 'networkidle' })
      expect(await violations(page)).toEqual([])
    })
  }
}

test('no serious violations in the open viewer', async ({ page }) => {
  await page.goto(PAGES[2]!, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /^Open photo/ }).first().click()
  expect(await violations(page)).toEqual([])
})

for (const path of PAGES) {
  test(`no sideways scrolling on ${path} at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path, { waitUntil: 'networkidle' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}
