import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../prisma/generated/client'

// Vercel's Postgres integration adds a pooled address; locally there is only the direct one
const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is not set')

export const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
