import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { copyPhotos, isLocalDatabase, removeStalePhotos } from '../../scripts/import/target'

describe('isLocalDatabase', () => {
  it('accepts only this computer', () => {
    expect(isLocalDatabase('postgresql://u:p@localhost:5432/siatista')).toBe(true)
    expect(isLocalDatabase('postgresql://u:p@127.0.0.1/siatista')).toBe(true)
    expect(isLocalDatabase('postgresql://u:p@db.example.com/siatista')).toBe(false)
    expect(isLocalDatabase('postgresql://u:p@localhost.example.com/siatista')).toBe(false)
  })

  it('rejects a host smuggled in the query string', () => {
    expect(isLocalDatabase('postgresql://u:p@localhost/siatista?host=db.example.com')).toBe(false)
    expect(isLocalDatabase('postgresql://u:p@localhost/siatista?hostaddr=203.0.113.1')).toBe(false)
    expect(isLocalDatabase('postgresql://u:p@localhost/siatista?schema=public')).toBe(true)
  })
})

describe('photo folder', () => {
  it('copies linked photos and removes only stale ones', () => {
    const source = mkdtempSync(join(tmpdir(), 'src-'))
    const target = mkdtempSync(join(tmpdir(), 'dst-'))
    writeFileSync(join(source, 'siatista_1.jpg'), 'a')
    writeFileSync(join(target, 'siatista_2.jpg'), 'old')
    writeFileSync(join(target, 'notes.txt'), 'keep')
    copyPhotos(source, target, ['siatista_1.jpg'])
    removeStalePhotos(target, ['siatista_1.jpg'])
    expect(readdirSync(target).sort()).toEqual(['notes.txt', 'siatista_1.jpg'])
  })
})
