import { describe, expect, it } from 'vitest'
import { altText, cleanText } from '../../scripts/import/clean'

describe('cleanText', () => {
  it('removes legacy padding', () => {
    expect(cleanText('Snapshots      &nbsp;&nbsp;')).toBe('Snapshots')
    expect(cleanText('Demeure Patrona - Tati\r\n')).toBe('Demeure Patrona-Tati')
    expect(cleanText(null)).toBe('')
  })
  it('falls back to the monument name for blank captions', () => {
    expect(altText('  ', 'Town Hall')).toBe('Town Hall')
    expect(altText(null, 'Town Hall')).toBe('Town Hall')
    expect(altText('Gate', 'Town Hall')).toBe('Gate')
  })
})

describe('dashes', () => {
  it('keeps a dash that separates phrases', () => {
    expect(cleanText('mansion - well kiosk')).toBe('mansion – well kiosk')
    expect(cleanText('enceinte de la demeure Patrona - Tati\r\n')).toBe('enceinte de la demeure Patrona-Tati')
  })
  it('repairs the German category name', () => {
    expect(cleanText('Moment - aufnahmen')).toBe('Momentaufnahmen')
  })
})
