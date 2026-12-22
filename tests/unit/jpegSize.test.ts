import { describe, expect, it } from 'vitest'
import { jpegSize } from '../../scripts/import/jpegSize'

/** A minimal JPEG header stored as 532x356, optionally with an EXIF orientation tag. */
function jpeg(orientation?: number, littleEndian = false) {
  const u16 = (n: number) => littleEndian ? [n & 255, n >> 8] : [n >> 8, n & 255]
  const u32 = (n: number) => littleEndian ? [...u16(n & 0xFFFF), ...u16(n >>> 16)] : [...u16(n >>> 16), ...u16(n & 0xFFFF)]
  const tiff = [
    ...Buffer.from(littleEndian ? 'II' : 'MM'), ...u16(42), ...u32(8),
    ...u16(1), ...u16(0x0112), ...u16(3), ...u32(1), ...u16(orientation ?? 1), 0, 0, ...u32(0),
  ]
  const app1 = [...Buffer.from('Exif\0\0'), ...tiff]
  return Buffer.from([
    0xFF, 0xD8,
    ...(orientation === undefined ? [] : [0xFF, 0xE1, 0, app1.length + 2, ...app1]),
    0xFF, 0xC0, 0, 11, 8, 356 >> 8, 356 & 255, 532 >> 8, 532 & 255, 1, 1, 0x11, 0,
  ])
}

describe('jpegSize', () => {
  it('reads the stored size', () => {
    expect(jpegSize(jpeg())).toEqual({ width: 532, height: 356 })
    expect(jpegSize(jpeg(1))).toEqual({ width: 532, height: 356 })
    expect(jpegSize(jpeg(3))).toEqual({ width: 532, height: 356 })
  })

  it('swaps the sides of a photo the browser shows turned', () => {
    for (const orientation of [5, 6, 7, 8]) expect(jpegSize(jpeg(orientation))).toEqual({ width: 356, height: 532 })
    expect(jpegSize(jpeg(8, true))).toEqual({ width: 356, height: 532 })
  })
})
