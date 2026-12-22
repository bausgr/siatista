import { z } from 'zod'
import { uniqueSlugs } from '../../shared/utils/slugify'
import type { Locale } from '../../shared/types'
import { altText, cleanText } from './clean'
import { parseDump } from './parseDump'
import type { PhotoFile } from './jpegSize'

const id = z.number().int().positive()
const text = z.string().nullable()
const names = { name_gr: z.string(), name_en: z.string(), name_de: z.string(), name_fr: z.string() }
const categoryRow = z.object({ cat_id: id, ...names })
const monumentRow = z.object({ mon_id: id, cat_id: id, ...names })
const imageRow = z.object({ img_id: id, mon_id: id, lezanta_gr: text, lezanta_en: text, lezanta_de: text, lezanta_fr: text })

function localized(rows: ({ id: number } & z.infer<z.ZodObject<typeof names>>)[]) {
  const clean = rows.map(r => ({ id: r.id, el: cleanText(r.name_gr), en: cleanText(r.name_en), de: cleanText(r.name_de), fr: cleanText(r.name_fr) }))
  const slugs = (locale: Locale) => uniqueSlugs(clean.map(r => ({ id: r.id, name: r[locale] })), locale)
  const [el, en, de, fr] = [slugs('el'), slugs('en'), slugs('de'), slugs('fr')]
  return clean.map(r => ({
    id: r.id,
    nameEl: r.el, nameEn: r.en, nameDe: r.de, nameFr: r.fr,
    slugEl: el.get(r.id)!, slugEn: en.get(r.id)!, slugDe: de.get(r.id)!, slugFr: fr.get(r.id)!,
  }))
}

export function buildData(sql: string, files: PhotoFile[]) {
  const categoryRows = z.array(categoryRow).parse(parseDump(sql, 'categories'))
  const monumentRows = z.array(monumentRow).parse(parseDump(sql, 'monuments'))
  const imageRows = z.array(imageRow).parse(parseDump(sql, 'images'))

  const categories = localized(categoryRows.map(r => ({ ...r, id: r.cat_id })))
  const categoryIds = new Set(categories.map(c => c.id))

  const monumentNames = localized(monumentRows.map(r => ({ ...r, id: r.mon_id })))
  const monuments = monumentRows.map((r, i) => {
    if (!categoryIds.has(r.cat_id)) throw new Error(`Monument ${r.mon_id} points to missing category ${r.cat_id}`)
    return { ...monumentNames[i]!, categoryId: r.cat_id }
  })
  const monumentById = new Map(monuments.map(m => [m.id, m]))
  const fileByName = new Map(files.map(f => [f.name, f]))

  const images = imageRows.map((r) => {
    const monument = monumentById.get(r.mon_id)
    if (!monument) throw new Error(`Image ${r.img_id} points to missing monument ${r.mon_id}`)
    const file = fileByName.get(`siatista_${r.img_id}.jpg`)
    if (!file) throw new Error(`Missing file siatista_${r.img_id}.jpg`)
    return {
      id: r.img_id, monumentId: r.mon_id, fileName: file.name, width: file.width, height: file.height,
      captionEl: cleanText(r.lezanta_gr) || null, captionEn: cleanText(r.lezanta_en) || null,
      captionDe: cleanText(r.lezanta_de) || null, captionFr: cleanText(r.lezanta_fr) || null,
      altEl: altText(r.lezanta_gr, monument.nameEl), altEn: altText(r.lezanta_en, monument.nameEn),
      altDe: altText(r.lezanta_de, monument.nameDe), altFr: altText(r.lezanta_fr, monument.nameFr),
    }
  })

  const linked = new Set(images.map(i => i.fileName))
  return { categories, monuments, images, unlinked: files.map(f => f.name).filter(n => !linked.has(n)) }
}
