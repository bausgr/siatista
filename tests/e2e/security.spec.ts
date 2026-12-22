import { expect, test } from '@playwright/test'

test('sends security headers', async ({ request }) => {
  const headers = (await request.get('/en')).headers()
  expect(headers['content-security-policy']).toContain('default-src \'self\'')
  expect(headers['x-powered-by']).toBeUndefined()
})

test('quick browsing is never throttled', async ({ page }) => {
  const throttled: string[] = []
  page.on('response', (r) => { if (r.status() === 429) throttled.push(r.url()) })
  // More page renders than the API limit, so server-side calls must not share a bucket
  for (let i = 0; i < 160; i++) {
    expect((await page.request.get('/en/mansions/patronas-tatis-residence')).status()).toBe(200)
  }
  for (let i = 0; i < 10; i++) await page.goto('/en/mansions', { waitUntil: 'networkidle' })
  expect(throttled).toEqual([])
})

// Runs before the rate limit test, which uses up this client's requests.
test('grants no cross-origin access to the API', async ({ request }) => {
  const response = await request.get('/api/en/categories', { headers: { origin: 'http://localhost:3000' } })
  expect(response.status()).toBe(200)
  expect(response.headers()['access-control-allow-origin']).toBeUndefined()
})

test('limits direct API calls', async ({ request }) => {
  const statuses: number[] = []
  for (let i = 0; i < 160; i++) statuses.push((await request.get('/api/fr/categories')).status())
  expect(statuses).toContain(429)
})

test('server rendering does not spend the visitor\'s API limit behind a proxy', async ({ browser }) => {
  const context = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': '203.0.113.7' } })
  for (let i = 0; i < 100; i++) {
    expect((await context.request.get('/en/mansions/patronas-tatis-residence')).status(), `page load ${i + 1}`).toBe(200)
  }
  await context.close()
})
