import { describe, expect, it } from 'vitest'
import { toMonumentCard, toPhoto } from '../../server/utils/toDto'

const image = { fileName: 'siatista_5.jpg', width: 532, height: 356, captionEl: 'Πύλη', captionEn: null, captionDe: 'Tor', captionFr: 'Porte', altEl: 'Πύλη', altEn: 'House', altDe: 'Tor', altFr: 'Porte' }
const monument = { id: 1, nameEl: 'Οικία', nameEn: 'House', nameDe: 'Haus', nameFr: 'Demeure', slugEl: 'oikia', slugEn: 'house', slugDe: 'haus', slugFr: 'demeure' }

describe('toDto', () => {
  it('picks the caption and alt of the locale', () => {
    expect(toPhoto(image, 'de')).toEqual({ src: '/fotos/siatista_5.jpg', width: 532, height: 356, alt: 'Tor', caption: 'Tor' })
    expect(toPhoto(image, 'en')).toMatchObject({ alt: 'House', caption: null })
  })
  it('gives a monument without photos a null cover', () => {
    expect(toMonumentCard({ ...monument, images: [] }, 'fr')).toEqual({ id: 1, name: 'Demeure', slug: 'demeure', cover: null })
  })
})
