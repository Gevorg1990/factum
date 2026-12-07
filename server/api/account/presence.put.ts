import { z } from 'zod'
import { presenceSections } from '~/shared/sitePresence'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

const section = z.enum(Object.keys(presenceSections))
const presence = z.union([
  z.object({ section, tab: z.uuid().optional() }),
  z.object({ section: z.null(), tab: z.uuid() }),
])

export default defineEventHandler(async event => {
  const { id } = await requireUser(event)
  const input = await readValidatedBody(event, presence.parse)
  await db.$executeRaw`
    SELECT record_site_presence(${id}::text, ${input.section}::text, ${input.tab ?? null}::text, ${input.section !== null}::boolean)
  `
  return sendNoContent(event)
})
