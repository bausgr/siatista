import { describe, expect, it } from 'vitest'
import { slugify, uniqueSlugs } from '#shared/utils/slugify'

describe('slugify', () => {
  it('transliterates each language', () => {
    expect(slugify('αρχοντικά', 'el')).toBe('archontika')
    expect(slugify('εκκλησίες', 'el')).toBe('ekklisies')
    expect(slugify('Herrenhäuser', 'de')).toBe('herrenhaeuser')
    expect(slugify('Maisons de maître', 'fr')).toBe('maisons-de-maitre')
  })
  it('gives equal names distinct slugs', () => {
    const slugs = uniqueSlugs([{ id: 1, name: 'Mill' }, { id: 2, name: 'Mill' }], 'en')
    expect([...slugs.values()]).toEqual(['mill', 'mill-2'])
  })
  it('never returns an empty slug', () => {
    expect([...uniqueSlugs([{ id: 7, name: '—' }], 'en').values()]).toEqual(['7'])
  })
})
