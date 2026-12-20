import { PrismaClient } from '@prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import {createRequire} from 'node:module'
import {join} from 'node:path'

export const usingMaria = process.env.FACTUM_DB_DRIVER === 'mariadb'
function localClient(): PrismaClient {
  const root = process.env.FACTUM_DB_ROOT
  const release = process.env.FACTUM_RELEASE_DIR
  if (!root || !release) throw Error('Missing private runtime')
  return createRequire(join(release, 'server/index.mjs'))('./local-database.cjs').client(root)
}
const globalDb = globalThis as unknown as { factumDb?: PrismaClient }
export const db = globalDb.factumDb ?? (usingMaria ? localClient() : process.env.FACTUM_NEON_WSS === '1'
  ? new PrismaClient({ adapter: new PrismaNeon({connectionString:process.env.DATABASE_URL, max:3, connectionTimeoutMillis:15000, idleTimeoutMillis:30000}) })
  : new PrismaClient())
if (process.env.NODE_ENV !== 'production') globalDb.factumDb = db
export const databaseEnabled = () => Boolean(process.env.DATABASE_URL)
