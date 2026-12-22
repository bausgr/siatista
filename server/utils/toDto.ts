import type { CategoryLink, Locale, MonumentCard, Photo, Slugs } from '../../shared/types'

export const SUFFIX = { el: 'El', en: 'En', de: 'De', fr: 'Fr' } as const
type Suffix = (typeof SUFFIX)[Locale]

type Named = { id: number } & Record<`name${Suffix}` | `slug${Suffix}`, string>
type ImageRow = { fileName: string, width: number, height: number }
  & Record<`alt${Suffix}`, string> & Record<`caption${Suffix}`, string | null>

export function toSlugs(row: Named): Slugs {
  return { el: row.slugEl, en: row.slugEn, de: row.slugDe, fr: row.slugFr }
}

export function toPhoto(image: ImageRow, locale: Locale): Photo {
  const s = SUFFIX[locale]
  return { src: `/fotos/${image.fileName}`, width: image.width, height: image.height, alt: image[`alt${s}`], caption: image[`caption${s}`] }
}

export function toCategoryLink(row: Named, locale: Locale): CategoryLink {
  const s = SUFFIX[locale]
  return { id: row.id, name: row[`name${s}`], slug: row[`slug${s}`], slugs: toSlugs(row) }
}

export function toMonumentCard(row: Named & { images: ImageRow[] }, locale: Locale): MonumentCard {
  const s = SUFFIX[locale]
  const cover = row.images[0]
  return { id: row.id, name: row[`name${s}`], slug: row[`slug${s}`], cover: cover ? toPhoto(cover, locale) : null }
}
