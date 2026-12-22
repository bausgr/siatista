import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../prisma/generated/client'
import { buildData } from './build'
import { listPhotos } from './jpegSize'
import { copyPhotos, isLocalDatabase, removeStalePhotos } from './target'

const SOURCE = 'html/images/fotos'
const TARGET = 'public/fotos'

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is not set')
if (!isLocalDatabase(connectionString) && !process.argv.includes('--allow-remote')) {
  throw new Error('This replaces all content. Pass --allow-remote to run it against a non-local database.')
}

const data = buildData(readFileSync('siatista.sql', 'utf8'), listPhotos(SOURCE))
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
const linked = data.images.map(image => image.fileName)

// Copy first, so the database never names a file that is not there.
copyPhotos(SOURCE, TARGET, linked)

try {
  await db.$transaction([
    db.image.deleteMany(),
    db.monument.deleteMany(),
    db.category.deleteMany(),
    db.category.createMany({ data: data.categories }),
    db.monument.createMany({ data: data.monuments }),
    db.image.createMany({ data: data.images }),
    db.$executeRaw`SELECT setval(pg_get_serial_sequence('"Category"', 'id'), (SELECT max(id) FROM "Category"))`,
    db.$executeRaw`SELECT setval(pg_get_serial_sequence('"Monument"', 'id'), (SELECT max(id) FROM "Monument"))`,
    db.$executeRaw`SELECT setval(pg_get_serial_sequence('"Image"', 'id'), (SELECT max(id) FROM "Image"))`,
  ])
}
finally {
  await db.$disconnect()
}

removeStalePhotos(TARGET, linked)

console.log(`Imported ${data.categories.length} categories, ${data.monuments.length} monuments, ${data.images.length} images.`)
console.log(`Unlinked files (${data.unlinked.length}), kept in ${SOURCE}:\n${data.unlinked.join(', ')}`)
