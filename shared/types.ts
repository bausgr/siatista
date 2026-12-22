export const LOCALES = ['el', 'en', 'de', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export type Slugs = Record<Locale, string>

export interface Photo { src: string, width: number, height: number, alt: string, caption: string | null }
export interface CategoryLink { id: number, name: string, slug: string, slugs: Slugs }
export interface MonumentCard { id: number, name: string, slug: string, cover: Photo | null }
export interface CategoryPage extends CategoryLink { monuments: MonumentCard[] }
export interface MonumentPage { name: string, slugs: Slugs, category: CategoryLink, photos: Photo[] }
