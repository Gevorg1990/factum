import {localRows} from '../utils/mariaQuery'
import { Prisma } from '@prisma/client'
import { homeStatsDefaults, type HomeContentStats } from '../../shared/homeContentStats'
import { galleryHiddenSculptureIds } from '../../utils/art/galleryLayout'
import { usingMaria, db, databaseEnabled } from '../utils/db'

const gameModes = ['million', 'genius', 'logic']
type PresentationKey = keyof typeof homeStatsDefaults
type DatabaseHomeStats = Omit<HomeContentStats, PresentationKey> & Record<PresentationKey, string | null>

const loadHomeStats = defineCachedFunction(async (): Promise<HomeContentStats> => {
  if (!databaseEnabled()) {
    const [{ getLegacyContent }, { libraryBooks }, { visibleGalleryArtworks }] = await Promise.all([
      import('../utils/legacyContent'),
      import('../../data/library/catalog'),
      import('../../data/art/gallery'),
    ])
    let articles = 0
    let questions = 0
    const games = new Set<string>()
    for (const item of getLegacyContent()) {
      if (item.kind === 'ARTICLE' && item.data.subject && item.data.listed !== false) articles++
      if (item.kind === 'GAME' && gameModes.includes(item.data.mode)) {
        questions++
        games.add(item.data.mode)
      }
    }
    return { articles, questions, games: games.size, books: libraryBooks.length, artworks: visibleGalleryArtworks.length, ...homeStatsDefaults }
  }

  // Use published snapshots, including when an editor has saved an unpublished revision.
  // The gallery also requires published status and excludes its hidden models.
  const [stats] = usingMaria ? await localRows<DatabaseHomeStats>(Prisma.sql`
    SELECT (SELECT COUNT(*) FROM Content WHERE kind='ARTICLE' AND pubSubject IS NOT NULL AND pubListed=1) AS articles,
      (SELECT COUNT(*) FROM Content WHERE kind='GAME' AND pubMode IN (${Prisma.join(gameModes)})) AS questions,
      (SELECT COUNT(DISTINCT pubMode) FROM Content WHERE kind='GAME' AND pubMode IN (${Prisma.join(gameModes)})) AS games,
      (SELECT COUNT(*) FROM Content WHERE kind='BOOK' AND bookCard IS NOT NULL AND publishedData IS NOT NULL) AS books,
      (SELECT COUNT(*) FROM Content c WHERE kind='ARTWORK' AND status='PUBLISHED' AND publishedData IS NOT NULL
         AND c.key NOT IN (${Prisma.join([...galleryHiddenSculptureIds])})) AS artworks,
      (SELECT NULLIF(TRIM(JSON_VALUE(publishedData,'$.homeFreeAccess')),'') FROM Content c WHERE kind='SETTING' AND c.key='footer') AS homeFreeAccess
    `,[],['articles','questions','games','books','artworks']) : await db.$queryRaw<DatabaseHomeStats[]>`
    SELECT
      (count(*) FILTER (WHERE kind = 'ARTICLE' AND "publishedData"->>'subject' IS NOT NULL
        AND "publishedData"->'listed' IS DISTINCT FROM 'false'::jsonb))::integer AS articles,
      (count(*) FILTER (WHERE kind = 'GAME'
        AND "publishedData"->>'mode' IN (${Prisma.join(gameModes)})))::integer AS questions,
      (count(DISTINCT "publishedData"->>'mode') FILTER (WHERE kind = 'GAME'
        AND "publishedData"->>'mode' IN (${Prisma.join(gameModes)})))::integer AS games,
      (count(*) FILTER (WHERE kind = 'BOOK'))::integer AS books,
      (count(*) FILTER (WHERE kind = 'ARTWORK' AND status = 'PUBLISHED'
        AND key NOT IN (${Prisma.join(galleryHiddenSculptureIds)})))::integer AS artworks,
      max(NULLIF(btrim("publishedData"->>'homeFreeAccess'), '')) FILTER (WHERE kind = 'SETTING') AS "homeFreeAccess"
    FROM "Content"
    WHERE (kind IN ('ARTICLE', 'GAME', 'BOOK', 'ARTWORK') OR (kind = 'SETTING' AND key = 'footer'))
      AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb
  `
  return {
    ...stats!,
    homeFreeAccess: stats!.homeFreeAccess ?? homeStatsDefaults.homeFreeAccess,
  }
}, { name: 'home-content-stats', maxAge: 30, swr: false, getKey: () => databaseEnabled() ? 'database' : 'files' })

export default defineEventHandler(() => loadHomeStats())
