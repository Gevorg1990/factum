import { z } from 'zod'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

const history = z.object({
  userId: z.string().min(1).max(128),
  before: z.string().min(1).max(128).optional(),
})
const pageSize = 15

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN'])
  if (event.method !== 'GET') throw createError({ statusCode: 405 })

  const { userId, before } = await getValidatedQuery(event, history.parse)
  const items = await db.confirmedDonation.findMany({
    where: { userId },
    ...(before ? { cursor: { id: before, userId }, skip: 1 } : {}),
    take: pageSize + 1,
    orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
    select: { id: true, amountAmd: true, receivedAt: true },
  })
  return { items: items.slice(0, pageSize), more: items.length > pageSize }
})
