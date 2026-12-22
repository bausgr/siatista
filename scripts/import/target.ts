import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

export function isLocalDatabase(connectionString: string): boolean {
  return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(connectionString).hostname)
}

export function copyPhotos(source: string, target: string, names: string[]) {
  mkdirSync(target, { recursive: true })
  for (const name of names) copyFileSync(join(source, name), join(target, name))
}

export function removeStalePhotos(target: string, names: string[]) {
  const keep = new Set(names)
  for (const name of readdirSync(target)) {
    if (/^siatista_\d+\.jpg$/.test(name) && !keep.has(name)) rmSync(join(target, name))
  }
}
