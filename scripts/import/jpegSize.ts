import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface PhotoFile { name: string, width: number, height: number }

/** Reads the size from the first start-of-frame marker. */
export function jpegSize(data: Buffer): { width: number, height: number } {
  let i = 2
  while (i + 9 < data.length) {
    if (data[i] !== 0xFF) { i++; continue }
    const marker = data[i + 1]!
    if (marker === 0xFF) { i++; continue }
    if (marker >= 0xC0 && marker <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(marker)) {
      return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) }
    }
    if (marker === 0x01 || (marker >= 0xD0 && marker <= 0xD8)) { i += 2; continue }
    i += 2 + data.readUInt16BE(i + 2)
  }
  throw new Error('Not a readable JPEG')
}

export function listPhotos(dir: string): PhotoFile[] {
  return readdirSync(dir)
    .filter(name => /^siatista_\d+\.jpg$/.test(name))
    .map(name => ({ name, ...jpegSize(readFileSync(join(dir, name))) }))
}
