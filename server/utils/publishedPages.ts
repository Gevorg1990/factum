import {hallPageSize} from '../../utils/library/hallPages'

// These exact, published projections are the only shared data. Authentication
// still runs on every request. Searches, drafts and personalized results bypass it.
const lifetimes = new Map<string, number>([
  ['content?key=footer&kind=SETTING&limit=100', 60],
  ['content?key=footer&kind=SETTING', 60],
  ['content?kind=CATEGORY&limit=100', 45],
  ['content?armenian=true&kind=PERSON&limit=20&view=directory', 30],
  ['content?armenian=true&kind=PERSON&limit=5&view=carousel', 15],
  ['content?kind=FACT&limit=12&view=carousel', 15],
  ['content?kind=EVENT&limit=20&view=featured', 30],
  // Bound the cache to the busy opening pages. Larger catalogues, book
  // lookups and all searches stay out of this shared in-memory cache.
  ['library?view=hall', 45],
  [`library?limit=${hallPageSize}&view=hall`, 45],
  [`library?limit=${hallPageSize}&page=2&view=hall`, 45],
  [`library?limit=${hallPageSize}&page=3&view=hall`, 45],
  ['sitemap?', 60],
])
const pages = new Map<string,{until:number; result:Promise<unknown>}>()
export function clearPublishedPages() { pages.clear() }
export function publishedPage<T>(endpoint:'content'|'library'|'sitemap', query:Record<string,unknown>, read:()=>Promise<T>):Promise<T> {
  const params = new URLSearchParams()
  for (const [name,value] of Object.entries(query)) {
    if (typeof value !== 'string') return read()
    params.append(name,value)
  }
  params.sort()
  const key = endpoint + '?' + params
  const seconds = lifetimes.get(key)
  if (!seconds) return read()
  const now = Date.now()
  const previous = pages.get(key)
  if (previous && previous.until > now) return previous.result as Promise<T>
  const result = read()
  pages.set(key,{until:now+seconds*1000,result})
  result.catch(()=>{ if (pages.get(key)?.result===result) pages.delete(key) })
  return result
}
