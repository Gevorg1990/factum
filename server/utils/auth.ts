import { createHash, randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import type { User } from '@prisma/client'
import { usingMaria, db } from './db'
export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex')
export const publicUser = (user: { id: string; email: string; name: string; role: string; googleSubject?:string|null; passwordHash?:string }) => ({ id: user.id, email: user.email, name: user.name, role: user.role, googleOnly: Boolean(user.googleSubject && !user.passwordHash) })
// Only the internal calls made while rendering a single request share this lookup.
const requestUsers = new WeakMap<object,{ digest:string; user:Promise<User|null> }>()
async function findSessionUser(digest:string) {
  if (usingMaria) {
    const session = await db.session.findFirst({
      where:{tokenHash:digest,expiresAt:{gt:new Date()},user:{disabled:false,activationRequired:false}},
      select:{user:true},
    })
    return session?.user ?? null
  }
  const [user] = await db.$queryRaw<User[]>`SELECT u.* FROM "Session" s
    JOIN "User" u ON u.id = s."userId"
    WHERE s."tokenHash" = ${digest} AND s."expiresAt" > (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
    AND u.disabled = false AND u."activationRequired" = false LIMIT 1`
  return user ?? null
}
export async function currentUser(event: H3Event) {
  // Preserve an identity already set on this event by trusted server code.
  if (Object.hasOwn(event.context,'factumUser')) return event.context.factumUser as User|null
  const token = getCookie(event, 'factum-session')
  if (!token) return null
  const digest = tokenHash(token)
  // Nitro passes the parent request context to its in-process fetch adapter.
  // This object is created by the server and cannot come from HTTP headers.
  const request = event.node.req as typeof event.node.req & { __unenv__?:{ nitro?:object } }
  const scope = request.__unenv__?.nitro ?? event.context.nitro ?? event.context
  const existing = requestUsers.get(scope)
  if (existing?.digest === digest) return existing.user
  const user = findSessionUser(digest)
  requestUsers.set(scope,{digest,user})
  return user
}
export async function requireUser(event: H3Event, roles?: string[]) {
  const user = await currentUser(event)
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Մուտք գործեք համակարգ' })
  if (roles && !roles.includes(user.role)) throw createError({ statusCode: 403, statusMessage: 'Մուտքն արգելված է' })
  return user
}
export async function startSession(event: H3Event, userId: string) {
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
  await db.session.create({ data: { tokenHash: tokenHash(token), userId, expiresAt } })
  setCookie(event, 'factum-session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt })
}
export async function limitAuth(event: H3Event, identity: string) {
  const bucket = Math.floor(Date.now() / 900000)
  // Database-backed counters work across Vercel instances. Never trust a client-supplied user ID.
  for (const subject of [getRequestIP(event, {xForwardedFor:Boolean(process.env.VERCEL)}) || 'unknown', identity]) {
    const key = tokenHash(`${subject}:${bucket}`)
    const counter = await db.rateLimit.upsert({ where: { key }, create: { key, expiresAt: new Date((bucket + 1) * 900000) }, update: { count: { increment: 1 } } })
    if (counter.count > 20) throw createError({ statusCode: 429, statusMessage: 'Չափազանց շատ փորձեր․ փորձեք ավելի ուշ' })
  }
}
