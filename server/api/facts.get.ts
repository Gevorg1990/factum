import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { db, databaseEnabled } from '../utils/db'
import { createFactDirectory } from '../utils/factDirectory'
import type { InterestingFact } from '../../data/facts'

type Reader = ReturnType<typeof createFactDirectory>
let cache: { revision: string; read: Reader } | undefined
let pending: Promise<Reader> | undefined

async function openDirectory() {
  if (!databaseEnabled()) {
    if (cache?.revision === 'files') return cache.read
    const [{ facts }, { default: additions }] = await Promise.all([
      import('../../data/facts'), import('../data/additionalFacts.json'),
    ])
    const read = createFactDirectory([...facts, ...additions as InterestingFact[]])
    cache = { revision: 'files', read }
    return read
  }
  const where = { kind: 'FACT' as const, publishedData: { not: Prisma.DbNull } }
  const stats = await db.content.aggregate({ where, _count: true, _max: { updatedAt: true } })
  const revision = stats._count + '/' + stats._max.updatedAt?.getTime()
  if (cache?.revision === revision) return cache.read
  const records = await db.content.findMany({ where, select: { publishedData: true }, orderBy: { key: 'asc' } })
  const read = createFactDirectory(records.map(row => row.publishedData as unknown as InterestingFact))
  cache = { revision, read }
  return read
}

const options = z.object({
  q: z.string().max(160).optional(),
  category: z.string().max(80).optional(),
  page: z.coerce.number().int().min(1).max(100000).optional(),
  pin: z.string().max(250).optional(),
})
export default defineEventHandler(async event => {
  const query = await getValidatedQuery(event, options.parse)
  setHeader(event, 'cache-control', query.pin || query.q
    ? 'private, no-store' : 'public, max-age=0, s-maxage=30, stale-while-revalidate=30')
  pending ??= openDirectory().finally(() => { pending = undefined })
  return (await pending)(query)
})
