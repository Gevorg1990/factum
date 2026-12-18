import { createError, defineEventHandler, getQuery, readValidatedBody } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'
import { z } from 'zod'
import {
  SUPPORT_CARD_DISPLAY_KEY, SUPPORT_PREVIEW_HISTORY_SIZE, SUPPORT_PREVIEW_KEY_PREFIX, supportCardDisplays, supportPaymentUrl,
  type SupportPreviewHistoryPage, type SupportPreviewInput, type SupportPreviewSummary,
} from '../../../shared/supportPreview'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

const inputSchema = z.object({
  id: z.uuid(),
  amount: z.number().int().positive(),
  anonymous: z.boolean(),
  showPhoto: z.boolean(),
}).strict()
const displaySchema = z.enum(supportCardDisplays)

function donationDisplay(anonymous: boolean, showPhoto: boolean) {
  if (anonymous) return 'anonymous'
  return showPhoto ? 'named-with-photo' : 'named'
}

async function readSummary(userId: string): Promise<SupportPreviewSummary> {
  const prefix = SUPPORT_PREVIEW_KEY_PREFIX + '%'
  const [summary] = await db.$queryRaw<Array<Omit<SupportPreviewSummary, 'date' | 'display'> & { date: Date | null; display: unknown }>>`
    WITH donations AS (
      SELECT "key", "value", "updatedAt"
      FROM "Progress"
      WHERE "userId" = ${userId} AND "key" LIKE ${prefix}
    ), totals AS (
      SELECT
        COALESCE(SUM(("value"->>'amount')::numeric), 0)::text AS total,
        COUNT(*)::int AS count
      FROM donations
    ), latest AS (
      SELECT "value", "updatedAt"
      FROM donations
      ORDER BY "updatedAt" DESC, "key" DESC LIMIT 1
    )
    SELECT
      totals.total,
      totals.count,
      latest."updatedAt" AS date,
      COALESCE((latest."value"->>'anonymous')::boolean, latest."updatedAt" IS NOT NULL) AS anonymous,
      COALESCE((latest."value"->>'showPhoto')::boolean, false) AS "showPhoto",
      preference."value" AS display
    FROM totals
    LEFT JOIN latest ON true
    LEFT JOIN "Progress" AS preference
      ON preference."userId" = ${userId} AND preference."key" = ${SUPPORT_CARD_DISPLAY_KEY}
  `
  const date = summary.date?.toISOString() ?? null
  const preference = displaySchema.safeParse(summary.display).data ?? 'latest'
  const display = preference === 'latest' && summary.count
    ? donationDisplay(summary.anonymous, summary.showPhoto)
    : preference
  return { ...summary, date, display, anonymous: display === 'anonymous', showPhoto: display === 'named-with-photo' }
}

async function readHistory(userId: string, requestedPage: number): Promise<SupportPreviewHistoryPage> {
  const where = { userId, key: { startsWith: SUPPORT_PREVIEW_KEY_PREFIX } }
  const count = await db.progress.count({ where })
  const pageCount = Math.max(1, Math.ceil(count / SUPPORT_PREVIEW_HISTORY_SIZE))
  const page = Math.min(requestedPage, pageCount)
  const rows = await db.progress.findMany({
    where,
    select: { key: true, value: true, updatedAt: true },
    orderBy: [{ updatedAt: 'desc' }, { key: 'desc' }],
    skip: (page - 1) * SUPPORT_PREVIEW_HISTORY_SIZE,
    take: SUPPORT_PREVIEW_HISTORY_SIZE,
  })
  const items = rows.map(row => {
    const { amount, anonymous } = row.value as SupportPreviewInput
    return { id: row.key.slice(SUPPORT_PREVIEW_KEY_PREFIX.length), amount, anonymous, date: row.updatedAt.toISOString() }
  })
  return { items, page, pageCount }
}

export default defineEventHandler(async event => {
  const { id: userId } = await requireUser(event)
  if (event.method === 'GET') {
    const queryPage = getQuery(event).page
    if (queryPage === undefined) return readSummary(userId)

    const page = z.coerce.number().int().positive().safeParse(queryPage)
    if (typeof queryPage !== 'string' || !page.success) throw createError({ statusCode: 400 })
    return readHistory(userId, page.data)
  }
  if (event.method !== 'PUT' && event.method !== 'PATCH') throw createError({ statusCode: 405 })
  if (supportPaymentUrl(useRuntimeConfig(event).public.donationUrl)) throw createError({ statusCode: 409 })

  if (event.method === 'PATCH') {
    const { display } = await readValidatedBody(event, z.object({ display: displaySchema }).strict().parse)
    const key = SUPPORT_CARD_DISPLAY_KEY
    await db.progress.upsert({
      where: { userId_key: { userId, key } },
      create: { userId, key, value: display },
      update: { value: display },
    })
    return readSummary(userId)
  }

  const { id, amount, anonymous, showPhoto } = await readValidatedBody(event, inputSchema.parse)
  const display = donationDisplay(anonymous, showPhoto)
  await db.$transaction(async transaction => {
    const { count } = await transaction.progress.createMany({
      data: [{ userId, key: SUPPORT_PREVIEW_KEY_PREFIX + id, value: { amount, anonymous, showPhoto: display === 'named-with-photo' } }],
      skipDuplicates: true,
    })
    if (!count) return

    const key = SUPPORT_CARD_DISPLAY_KEY
    await transaction.progress.upsert({
      where: { userId_key: { userId, key } },
      create: { userId, key, value: display },
      update: { value: display },
    })
  })
  return readSummary(userId)
})
