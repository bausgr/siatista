import type { CategoryPage } from '#shared/types'

export default defineEventHandler(async (event): Promise<CategoryPage> => {
  const { locale, categorySlug } = routeParams(event, 'categorySlug')
  const category = await db.category.findFirst({
    where: { [`slug${SUFFIX[locale]}`]: categorySlug },
    include: { monuments: { orderBy: { id: 'asc' }, include: { images: { orderBy: { id: 'asc' }, take: 1 } } } },
  })
  if (!category) throw notFound()
  return {
    ...toCategoryLink(category, locale),
    monuments: category.monuments.map(monument => toMonumentCard(monument, locale)),
  }
})
