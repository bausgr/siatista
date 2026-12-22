import { expect, test } from '@playwright/test'

test('serves a category and a monument', async ({ request }) => {
  const category = await (await request.get('/api/en/mansions')).json()
  expect(category.monuments).toHaveLength(17)
  const monument = await (await request.get('/api/en/mansions/patronas-tatis-residence')).json()
  expect(monument.photos).toHaveLength(3)
})

for (const path of ['/api/xx/categories', '/api/en/nope', '/api/en/churches/patronas-tatis-residence', '/api/en/Bad%27Slug']) {
  test(`answers 404 for ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404)
  })
}
