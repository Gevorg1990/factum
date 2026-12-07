import { z } from 'zod'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

const userId = z.string().min(1).max(128)
const history = z.object({ userId, before: z.uuid().optional() })
const donation = z.object({
  id: z.uuid(),
  userId,
  amountAmd: z.number().int().positive().max(2_147_483_647),
  receivedAt: z.iso.datetime({ offset: true }).transform(value => new Date(value))
    .refine(date => date.getTime() <= Date.now(), 'Նշիր արդեն ստացված հանգանակության ամսաթիվը։'),
})
const select = { id: true, amountAmd: true, receivedAt: true } as const
const pageSize = 15

export default defineEventHandler(async event => {
  const actor = await requireUser(event, ['ADMIN'])
  if (event.method === 'GET') {
    const { userId, before } = await getValidatedQuery(event, history.parse)
    const items = await db.confirmedDonation.findMany({
      where: { userId },
      ...(before ? { cursor: { id: before, userId }, skip: 1 } : {}),
      take: pageSize + 1,
      orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
      select,
    })
    return { items: items.slice(0, pageSize), more: items.length > pageSize }
  }

  if (event.method !== 'POST') throw createError({ statusCode: 405 })
  const input = await readValidatedBody(event, donation.parse)
  return db.$transaction(async tx => {
    const user = await tx.user.findUnique({ where: { id: input.userId }, select: { id: true } })
    if (!user) throw createError({ statusCode: 404 })
    const result = await tx.confirmedDonation.createMany({ data: input, skipDuplicates: true })
    const record = await tx.confirmedDonation.findUniqueOrThrow({ where: { id: input.id } })
    if (record.userId !== input.userId || record.amountAmd !== input.amountAmd || record.receivedAt.getTime() !== input.receivedAt.getTime()) {
      throw createError({ statusCode: 409 })
    }
    if (result.count) {
      await tx.auditLog.create({ data: { userId: actor.id, action: 'donation-confirmed', target: record.id } })
    }
    const where = { userId: record.userId }
    const [count, latest] = await Promise.all([
      tx.confirmedDonation.count({ where }),
      tx.confirmedDonation.findFirst({ where, orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }], select }),
    ])
    return { count, latest }
  })
})
