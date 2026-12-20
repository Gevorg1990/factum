import { requireUser } from '../utils/auth'

const developmentContentReads = new Set([
  '/api/art/gallery', '/api/art/search', '/api/articles', '/api/bible/chapter',
  '/api/category-counts', '/api/content', '/api/games-round', '/api/geography/editorial',
  '/api/geography/search', '/api/home-content-stats', '/api/home-questions', '/api/library', '/api/population',
  '/api/search',
])
const developmentContentDetail = /^\/api\/(?:library\/[^/]+\/(?:text|speech)|people\/[^/]+\/catalog|portrait\/[^/]+)$/

export default defineEventHandler(async event=>{
  const path=getRequestURL(event).pathname
  if(!path.startsWith('/api/'))return
  setHeader(event,'cache-control','private, no-store')
  if(path.startsWith('/api/auth/')||path==='/api/health'||(path==='/api/contact'&&event.method==='POST'))return
  if(import.meta.dev&&event.method==='GET'&&(developmentContentReads.has(path)||developmentContentDetail.test(path)))return
  // Branding may be shown on the sign-in screen; other content requires an account.
  const query=getQuery(event)
  if(event.method==='GET'&&path==='/api/content'&&query.kind==='SETTING'&&query.key==='footer')return
  await requireUser(event)
})
