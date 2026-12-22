import type { H3Event } from 'h3'
import { z } from 'zod'
import { LOCALES } from '../../shared/types'

const locale = z.enum(LOCALES)
const slug = z.string().regex(/^[a-z0-9-]{1,120}$/)

export function notFound() {
  return createError({ statusCode: 404, statusMessage: 'Not Found' })
}

/** Parses the route params; anything malformed is simply not found. */
export function routeParams<K extends 'categorySlug' | 'monumentSlug'>(event: H3Event, ...slugs: K[]) {
  const shape = { locale, ...Object.fromEntries(slugs.map(k => [k, slug])) as Record<K, typeof slug> }
  const parsed = z.object(shape).safeParse(getRouterParams(event))
  if (!parsed.success) throw notFound()
  return parsed.data as { locale: z.infer<typeof locale> } & Record<K, string>
}
