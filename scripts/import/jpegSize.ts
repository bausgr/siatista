import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface PhotoFile { name: string, width: number, height: number }

/** EXIF orientation from an APP1 segment starting at `at`; 1 (upright) when it has none. */
function orientation(data: Buffer, at: number): number {
  if (data.toString('latin1', at + 4, at + 10) !== 'Exif\0\0') return 1
  const tiff = at + 10
  const little = data.toString('latin1', tiff, tiff + 2) === 'II'
  const u16 = (i: number) => little ? data.readUInt16LE(i) : data.readUInt16BE(i)
  const directory = tiff + (little ? data.readUInt32LE(tiff + 4) : data.readUInt32BE(tiff + 4))
  for (let i = 0; i < u16(directory); i++) {
    const entry = directory + 2 + i * 12
    if (u16(entry) === 0x0112) return u16(entry + 8)
  }
  return 1
}

/** The size as browsers show it: the first start-of-frame marker, turned by the EXIF orientation. */
export function jpegSize(data: Buffer): { width: number, height: number } {
  let i = 2
  let turned = false
  while (i + 9 < data.length) {
    if (data[i] !== 0xFF) { i++; continue }
    const marker = data[i + 1]!
    if (marker === 0xFF) { i++; continue }
    if (marker >= 0xC0 && marker <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(marker)) {
      const height = data.readUInt16BE(i + 5)
      const width = data.readUInt16BE(i + 7)
      // Orientations 5 to 8 are a quarter turn
      return turned ? { width: height, height: width } : { width, height }
    }
    if (marker === 0x01 || (marker >= 0xD0 && marker <= 0xD8)) { i += 2; continue }
    if (marker === 0xE1 && orientation(data, i) >= 5) turned = true
    i += 2 + data.readUInt16BE(i + 2)
  }
  throw new Error('Not a readable JPEG')
}

export function listPhotos(dir: string): PhotoFile[] {
  return readdirSync(dir)
    .filter(name => /^siatista_\d+\.jpg$/.test(name))
    .map(name => ({ name, ...jpegSize(readFileSync(join(dir, name))) }))
}
