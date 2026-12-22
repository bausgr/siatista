import type { MonumentPage } from '#shared/types'

export default defineEventHandler(async (event): Promise<MonumentPage> => {
  const { locale, categorySlug, monumentSlug } = routeParams(event, 'categorySlug', 'monumentSlug')
  const suffix = SUFFIX[locale]
  const monument = await db.monument.findFirst({
    where: { [`slug${suffix}`]: monumentSlug, category: { [`slug${suffix}`]: categorySlug } },
    include: { category: true, images: { orderBy: { id: 'asc' } } },
  })
  if (!monument) throw notFound()
  const card = toMonumentCard(monument, locale)
  return {
    name: card.name,
    slugs: toSlugs(monument),
    category: toCategoryLink(monument.category, locale),
    photos: monument.images.map(image => toPhoto(image, locale)),
  }
})
