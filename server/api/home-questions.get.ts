import {Prisma} from '@prisma/client'
import {localRows} from '../utils/mariaQuery'
import { usingMaria, db, databaseEnabled } from '../utils/db'

const questionGroups = defineCachedFunction(async (): Promise<string[][]> => {
  if (databaseEnabled()) {
    const rows = usingMaria ? await localRows<{titles:string[]}>(Prisma.sql`
      SELECT JSON_ARRAYAGG(DISTINCT pubTitle) AS titles FROM Content
      WHERE kind='ARTICLE' AND status <> 'ARCHIVED' AND pubListed=1
        AND NULLIF(pubSubject,'') IS NOT NULL AND NULLIF(TRIM(pubTitle),'') IS NOT NULL
      GROUP BY pubSubject`,['titles']) : await db.$queryRaw<{ titles: string[] }[]>`
      SELECT array_agg(DISTINCT "publishedData"->>'title') AS titles
      FROM "Content"
      WHERE kind = 'ARTICLE' AND "publishedData" IS NOT NULL
        AND status <> 'ARCHIVED'
        AND ("publishedData"->'listed') IS DISTINCT FROM 'false'::jsonb
        AND NULLIF("publishedData"->>'subject', '') IS NOT NULL
        AND NULLIF(btrim("publishedData"->>'title'), '') IS NOT NULL
      GROUP BY "publishedData"->>'subject'
    `
    return rows.map(row => row.titles)
  }

  const { getLegacyContent } = await import('../utils/legacyContent')
  const groups = new Map<string, Set<string>>()
  for (const { kind, data } of getLegacyContent()) {
    if (kind !== 'ARTICLE' || data.listed === false || typeof data.subject !== 'string'
      || typeof data.title !== 'string' || !data.title.trim()) continue
    const titles = groups.get(data.subject) ?? new Set<string>()
    titles.add(data.title)
    groups.set(data.subject, titles)
  }
  return [...groups.values()].map(titles => [...titles])
}, { name: 'home-question-groups', maxAge: 30, getKey: () => databaseEnabled() ? 'database' : 'files' })

export default defineEventHandler(async () => {
  const groups = [...await questionGroups()]
  const questions: string[] = []
  while (questions.length < 4 && groups.length) {
    const [titles] = groups.splice(Math.floor(Math.random() * groups.length), 1)
    if (!titles?.length) continue
    const start = Math.floor(Math.random() * titles.length)
    for (let offset = 0; offset < titles.length; offset++) {
      const title = titles[(start + offset) % titles.length]!
      if (questions.includes(title)) continue
      questions.push(title)
      break
    }
  }
  return questions
})
