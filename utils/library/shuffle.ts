type CatalogueItem = {topic: string; id?: unknown; title?: string; author?: string}

// This series has individual titles without a printed volume number.
const seriesOrder = [
  'book-81618ec0','book-0eb6fbdd','book-696b79d3','book-16468116',
  'book-90f7ccb3','book-ec1a4ec2','book-c692a917',
]
const ordinal = ['առաջին','երկրորդ','երրորդ','չորրորդ','հինգերորդ','վեցերորդ','յոթերորդ','ութերորդ','իններորդ','տասներորդ']
const roman = ['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv','xvi','xvii','xviii','xix','xx']
const numeral = '(\\d+|[ա-ֆ]|[ivx]+|' + ordinal.join('|') + ')'
const label = '(?:հատոր|հատորն|մաս|գիրք|հ\\.)'
const volume = new RegExp('(?:^|[\\s,.:՝․։«(–—-]+)(?:'+label+'[\\s:․.։-]*'+numeral+'|'+numeral+'(?:-?(?:ին|րդ))?\\s+'+label+')(?=$|[\\s,.:․։»)—–-])','u')
const normalize = (s = '') => s.normalize('NFC').toLowerCase().replace(/եւ/g,'և').replace(/\s+/g,' ').trim()

function volumeInfo(book: CatalogueItem) {
  const index = seriesOrder.indexOf(String(book.id))
  if (index !== -1) return {key:'potter', number:index+1}
  const title = normalize(book.title)
  const match = volume.exec(title)
  if (!match) return
  const token = (match[1] || match[2])!
  const number = Number(token) || (ordinal.indexOf(token)+1) || (roman.indexOf(token)+1)
    || ('աբգդեզէըթժ'.indexOf(token)+1)
  const stem = title.slice(0,match.index).trim()
  if (number && stem) return {key:normalize(book.author)+'/'+stem, number}
}

/** Called for one subject at a time. Ignore edition metadata for collected works. */
export function bookGroups<T extends CatalogueItem>(books: readonly T[]) {
  const groups: T[][] = []
  const series = new Map<string,T[]>()
  const order = new Map<T,number>()
  for (const book of books) {
    const info = volumeInfo(book)
    if (!info) { groups.push([book]); continue }
    let group = series.get(info.key)
    if (!group) { group = []; series.set(info.key,group); groups.push(group) }
    order.set(book,info.number)
    group.push(book)
  }
  for (const group of series.values()) group.sort((a,b)=>order.get(a)!-order.get(b)!)
  return groups
}

export function shuffle<T>(items: T[], random = Math.random) {
  for (let i = 1; i < items.length; i++) {
    const target = Math.floor(random() * (i+1))
    const item = items[i]!
    items[i] = items[target]!
    items[target] = item
  }
  return items
}

// Keep the subject at each position. Draw complete series as one unit.
export function shuffleByTopic<T extends CatalogueItem>(books: readonly T[], random = Math.random): T[] {
  return orderByTopic(books, random)
}

export function orderByTopic<T extends CatalogueItem>(books: readonly T[], random?: () => number): T[] {
  const result = [...books]
  const positions = new Map<string,number[]>()
  for (const [index, book] of books.entries()) {
    const indices = positions.get(book.topic) ?? []
    if (!indices.length) positions.set(book.topic,indices)
    indices.push(index)
  }
  for (const indices of positions.values()) {
    const groups = bookGroups(indices.map(index=>books[index]!))
    let cursor = 0
    if (random) shuffle(groups,random)
    for (const group of groups)
      for (const book of group) result[indices[cursor++]!] = book
  }
  return result
}
