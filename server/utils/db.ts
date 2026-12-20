import { PrismaClient } from '@prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
const globalDb = globalThis as unknown as { factumDb?: PrismaClient }
export const db = globalDb.factumDb ?? (process.env.FACTUM_NEON_WSS === '1'
  ? new PrismaClient({ adapter: new PrismaNeon({connectionString:process.env.DATABASE_URL, max:3, connectionTimeoutMillis:15000, idleTimeoutMillis:30000}) })
  : new PrismaClient())
if (process.env.NODE_ENV !== 'production') globalDb.factumDb = db
export const databaseEnabled = () => Boolean(process.env.DATABASE_URL)
