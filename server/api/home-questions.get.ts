import {Prisma} from '@prisma/client'
import {localRows} from '../utils/mariaQuery'
import { usingMaria, db, databaseEnabled } from '../utils/db'

type Question = { key:string; title:string }
const questionGroups = defineCachedFunction(async (): Promise<Question[][]> => {
  if (databaseEnabled()) {
    const rows = usingMaria ? await localRows<{titles:Question[]}>(Prisma.sql`
      SELECT JSON_ARRAYAGG(JSON_OBJECT('key',c.key,'title',pubTitle)) AS titles FROM Content c
      WHERE kind='ARTICLE' AND status <> 'ARCHIVED' AND pubListed=1
        AND NULLIF(pubSubject,'') IS NOT NULL AND NULLIF(TRIM(pubTitle),'') IS NOT NULL
      GROUP BY pubSubject`,['titles']) : await db.$queryRaw<{ titles: Question[] }[]>`
      SELECT json_agg(json_build_object('key',key,'title',"publishedData"->>'title')) AS titles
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
  const groups = new Map<string, Question[]>()
  for (const { kind, key, data } of getLegacyContent()) {
    if (kind !== 'ARTICLE' || data.listed === false || typeof data.subject !== 'string'
      || typeof data.title !== 'string' || !data.title.trim()) continue
    const titles = groups.get(data.subject) ?? []
    titles.push({key,title:data.title})
    groups.set(data.subject, titles)
  }
  return [...groups.values()]
}, { name: 'home-question-links-v2', maxAge: 30, getKey: () => databaseEnabled() ? 'database' : 'files' })

export default defineEventHandler(async event => {
  const groups = [...await questionGroups()]
  const questions: Question[] = []
  while (questions.length < 4 && groups.length) {
    const [titles] = groups.splice(Math.floor(Math.random() * groups.length), 1)
    if (!titles?.length) continue
    const start = Math.floor(Math.random() * titles.length)
    for (let offset = 0; offset < titles.length; offset++) {
      const item = titles[(start + offset) % titles.length]!
      if (questions.some(question => question.title === item.title)) continue
      questions.push(item)
      break
    }
  }
  return getQuery(event).links === '1' ? questions : questions.map(item => item.title)
})
