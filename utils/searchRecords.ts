export type SearchSubject = { name:string; url:string }
export type SearchRecord = { title:string; description:string; content?:string; url:string; kind:string; subject?:SearchSubject }
export type SearchResult = Omit<SearchRecord, 'content'> & { score:number }

function normalize(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('hy-AM').replace(/[՞՜՛։,.]/gu, '').trim()
}

type Prepared = { title:string; text:string }
// The worker reuses static records across requests. Dynamic rows can be
// collected as soon as their request ends, including their normalized text.
const prepared = new WeakMap<SearchRecord, Prepared>()
function prepare(record:SearchRecord) {
  let fields = prepared.get(record)
  if (!fields) {
    const title = normalize(record.title)
    fields = {title, text:normalize(record.description + ' ' + (record.content ?? ''))}
    prepared.set(record,fields)
  }
  return fields
}
function score(fields:Prepared, terms:string[], exact:string) {
  if (exact && fields.title === exact) return 5 * terms.length + 10
  let points = 0
  for (const term of terms) points += fields.title.includes(term) ? 5 : fields.text.includes(term) ? 1 : 0
  return points
}
export function scoreSearchRecord(record: SearchRecord, terms: string[]) {
  return score(prepare(record),terms.map(normalize).filter(Boolean),'')
}

function descriptionSnippet(record: SearchRecord, terms: string[]) {
  const description = record.description
  if (!record.content) return description
  const short = normalize(description)
  if (terms.some(term => short.includes(term))) return description
  const text = record.content.replace(/\s+/gu, ' ').trim()
  const lower = text.toLocaleLowerCase('hy-AM')
  const positions = terms.map(term => lower.indexOf(term)).filter(index => index >= 0)
  const match = positions.length ? Math.min(...positions) : 0
  let start = Math.max(0,match - 70)
  if (start > 0) {
    const boundary = text.lastIndexOf(' ',start)
    if (boundary >= 0) start = boundary + 1
  }
  const end = Math.min(text.length,start + 260)
  return `${start ? '…' : ''}${text.slice(start,end)}${end < text.length ? '…' : ''}`
}

export type SearchHit = {record:SearchRecord; score:number}
export function findSearchHits(records:SearchRecord[], terms:string[], query = '') {
  const hits:SearchHit[] = []
  const words = terms.map(normalize).filter(Boolean)
  const exact = normalize(query)
  if (!words.length && !exact) return hits
  for (const record of records) {
    const points = score(prepare(record),words,exact)
    if (points) hits.push({record,score:points})
  }
  return hits
}

// Build potentially expensive text excerpts only for the displayed page.
export function searchPage(hits:SearchHit[],terms:string[],offset:number,limit:number): SearchResult[] {
  const words = terms.map(normalize).filter(Boolean)
  return hits.sort((a,b)=>b.score-a.score).slice(offset,offset+limit).map(({record,score}) => ({
    title:record.title, description:descriptionSnippet(record,words), url:record.url, kind:record.kind,
    ...(record.subject ? {subject:record.subject} : {}), score,
  }))
}

export function searchRecords(records: SearchRecord[], terms: string[], limit = 20): SearchResult[] {
  return searchPage(findSearchHits(records,terms),terms,0,limit)
}
