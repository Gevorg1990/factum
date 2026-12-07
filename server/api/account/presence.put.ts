import { z } from 'zod'
import { presenceSections } from '~/shared/sitePresence'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

const presence = z.object({ section: z.enum(Object.keys(presenceSections)) })

export default defineEventHandler(async event => {
  const { id } = await requireUser(event)
  const { section } = await readValidatedBody(event, presence.parse)
  await db.$executeRaw`
    INSERT INTO "UserPresence" ("userId", "section", "seenAt")
    VALUES (${id}, ${section}, CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
    ON CONFLICT ("userId") DO UPDATE SET "section" = EXCLUDED."section", "seenAt" = EXCLUDED."seenAt"
    WHERE "UserPresence"."seenAt" <= EXCLUDED."seenAt"
      AND ("UserPresence"."section" <> EXCLUDED."section"
        OR "UserPresence"."seenAt" < EXCLUDED."seenAt" - INTERVAL '10 seconds')
  `
  return sendNoContent(event)
})
