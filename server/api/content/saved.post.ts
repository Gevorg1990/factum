import {Prisma} from '@prisma/client'
import {localRows} from '../../utils/mariaQuery'
import { z } from 'zod'
import { usingMaria, db, databaseEnabled } from '../../utils/db'
import { subjects, collectionSubjects } from '../../../data/subjects'

type SavedRow = { kind: string; key: string; title: string; subject?: string; section?: string }
const sectionNames = new Map([...subjects, ...collectionSubjects].map(subject => [
  subject.slug, ('shortName' in subject && subject.shortName) || subject.name,
]))

function describe({ kind, key, title, subject, section }: SavedRow) {
  const path = encodeURIComponent(key)
  switch (kind) {
    case 'EVENT': return { id:'history-'+key, title, to:'/history?event='+path, kind:'Հայոց պատմություն', category:'history' }
    case 'PERSON': return { id:'person-'+key, title, to:'/people/'+path+'#saved-person', kind:'Նշանավոր մարդ', category:'people' }
    case 'FACT': return { id:key, title, to:'/facts?fact='+path, kind:'Հետաքրքիր փաստ', category:'facts' }
    case 'ARTICLE': return {
      id:key, title, to:'/articles/'+path+'#saved-article', kind:'Հոդված', category:'encyclopedia',
      sourceSection: section || sectionNames.get(subject || '') || 'Հանրագիտարան',
    }
  }
}

let fileIndex: Map<string, NonNullable<ReturnType<typeof describe>>> | undefined
async function fileEntries() {
  if (fileIndex) return fileIndex
  const { getLegacyContent } = await import('../../utils/legacyContent')
  fileIndex = new Map()
  for (const { kind, key, title, data } of getLegacyContent()) {
    const entry = describe({ kind, key, title, subject: data.subject })
    if (entry) fileIndex.set(entry.id, entry)
  }
  return fileIndex
}

export default defineEventHandler(async event => {
  const { keys } = await readValidatedBody(event, z.object({ keys: z.array(z.string().max(250)).max(100) }).parse)
  const ids = new Set(keys)
  if (!ids.size) return { items: [] }
  if (!databaseEnabled()) {
    const index = await fileEntries()
    return { items: [...ids].map(key => index.get(key)).filter(Boolean) }
  }

  const lookup = [...new Set(keys.flatMap(key => [key, key.replace(/^(person-|history-)/, '')]))]
  const rows = usingMaria ? await localRows<SavedRow>(Prisma.sql`
    SELECT i.kind,i.key,COALESCE(i.pubTitle,JSON_VALUE(i.publishedData,'$.name')) AS title,i.pubSubject AS subject,
      COALESCE(JSON_VALUE(s.publishedData,'$.shortName'),JSON_VALUE(s.publishedData,'$.name')) AS section
    FROM Content i LEFT JOIN Content s ON i.kind='ARTICLE' AND s.kind='CATEGORY' AND s.key=i.pubSubject
    WHERE i.kind IN ('EVENT','PERSON','FACT','ARTICLE') AND i.key IN (${Prisma.join(lookup)})
      AND i.publishedData IS NOT NULL AND i.publishedData <> 'null'`) : await db.$queryRaw<SavedRow[]>`
    SELECT item.kind, item.key,
           COALESCE(item."publishedData"->>'title', item."publishedData"->>'name') AS title,
           item."publishedData"->>'subject' AS subject,
           COALESCE(section."publishedData"->>'shortName', section."publishedData"->>'name') AS section
    FROM "Content" item
    LEFT JOIN "Content" section ON item.kind = 'ARTICLE' AND section.kind = 'CATEGORY'
      AND section.key = item."publishedData"->>'subject'
    WHERE item.kind IN ('EVENT', 'PERSON', 'FACT', 'ARTICLE') AND item.key = ANY(${lookup})
      AND item."publishedData" IS NOT NULL AND item."publishedData" <> 'null'::jsonb
  `
  const items = rows.map(describe).filter(entry => entry && ids.has(entry.id))
  return { items }
})
