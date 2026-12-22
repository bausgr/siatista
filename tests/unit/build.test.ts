import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildData } from '../../scripts/import/build'
import { listPhotos } from '../../scripts/import/jpegSize'

const fixture = [
  "INSERT INTO `categories` (`cat_id`, `name_gr`, `name_en`, `name_de`, `name_fr`) VALUES\n(1, 'αρχοντικά', 'Mansions', 'Herrenhäuser', 'Maisons');",
  "INSERT INTO `monuments` (`mon_id`, `cat_id`, `name_gr`, `name_en`, `name_de`, `name_fr`) VALUES\n(1, 1, 'Οικία', 'House', 'Haus', 'Demeure');",
  "INSERT INTO `images` (`img_id`, `mon_id`, `lezanta_gr`, `lezanta_en`, `lezanta_de`, `lezanta_fr`) VALUES\n(5, 1, 'Πύλη', '', NULL, 'Porte\\r\\n');",
].join('\n')

describe('buildData', () => {
  it('links images to files and fills alt text', () => {
    const data = buildData(fixture, [{ name: 'siatista_5.jpg', width: 532, height: 356 }, { name: 'siatista_6.jpg', width: 1, height: 1 }])
    expect(data.images[0]).toMatchObject({ id: 5, fileName: 'siatista_5.jpg', width: 532, captionEn: null, altEn: 'House', captionFr: 'Porte', altFr: 'Porte' })
    expect(data.categories[0]).toMatchObject({ slugEl: 'archontika', slugEn: 'mansions' })
    expect(data.unlinked).toEqual(['siatista_6.jpg'])
  })
  it('names a missing file', () => {
    expect(() => buildData(fixture, [])).toThrow('siatista_5.jpg')
  })
  it('rejects an image without a monument', () => {
    expect(() => buildData(fixture.replace("(5, 1,", "(5, 9,"), [{ name: 'siatista_5.jpg', width: 1, height: 1 }])).toThrow('monument 9')
  })
})

describe.skipIf(!existsSync('data/siatista.sql'))('the real dump', () => {
  it('matches the known counts', () => {
    const data = buildData(readFileSync('data/siatista.sql', 'utf8'), listPhotos('data/fotos'))
    expect([data.categories.length, data.monuments.length, data.images.length, data.unlinked.length]).toEqual([6, 50, 492, 111])
    expect(data.images.find(i => i.id === 27)?.fileName).toBe('siatista_27.jpg')
    expect(data.monuments.find(m => m.id === 1)?.slugEn).toBe('patronas-tatis-residence')
    expect(data.images.every(i => i.width > 0 && i.height > 0 && Math.max(i.width, i.height) <= 532)).toBe(true)
  })
})
