export default defineEventHandler(async (event) => {
  const { locale } = routeParams(event)
  const categories = await db.category.findMany({ orderBy: { id: 'asc' } })
  return categories.map(category => toCategoryLink(category, locale))
})
