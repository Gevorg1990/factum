import { Prisma } from '@prisma/client'
import { db } from './db'

// MariaDB can return JSON expressions as text. Decode only known JSON columns.
export function decodeJson<T>(value: T | string): T {
  return typeof value === 'string' ? JSON.parse(value) as T : value
}
export async function localRows<T>(sql: Prisma.Sql, json: string[] = [], numbers: string[] = []) {
  const rows = await db.$queryRaw<Record<string, unknown>[]>(sql)
  for (const row of rows) {
    for (const k of json) if (row[k] != null) row[k] = decodeJson(row[k])
    for (const k of numbers) if (row[k] != null) row[k] = Number(row[k])
  }
  return rows as T[]
}

export const visibleArt = (hidden: readonly string[]) => Prisma.sql`
  kind = 'ARTWORK' AND status = 'PUBLISHED' AND publishedData IS NOT NULL
  AND c.key NOT IN (${Prisma.join([...hidden])})`

export const searchCollation = Prisma.sql`COLLATE utf8mb4_unicode_520_ci`
