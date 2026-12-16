import type { InterestingFact } from '../../data/facts'
import { factCategories } from '../../data/facts'

const normalized = (value: string) => value.normalize('NFC').toLocaleLowerCase('hy-AM').trim()
const labels = new Map<string, string>(factCategories.map(item => [item.id, item.name]))

// Give each topic an opening selection. Missing or unpublished picks are skipped.
const picks = [
  'fact-card-261', 'fact-card-298',
  'fact-planets-4', 'f2',
  'fact-animals-4', 'f1', 'fact-card-137', 'fact-card-661', 'fact-animals-2',
  'fact-card-113', 'fact-card-102', 'fact-card-676',
  'fact-plants-5', 'fact-card-639',
  'fact-insects-3', 'fact-card-654',
  'fact-card-667', 'fact-card-680',
  'fact-genetics-4', 'fact-genetics-3',
  'fact-card-624', 'fact-card-628',
  'fact-water-1', 'fact-card-107', 'fact-water-3',
  'fact-card-589', 'fact-card-593',
  'fact-card-114', 'fact-card-121', 'fact-geology-5',
  'fact-card-118', 'fact-card-117',
  'fact-history-5', 'fact-card-444',
  'fact-card-935', 'fact-card-981', 'fact-music-4',
  'fact-art-1', 'fact-card-922', 'fact-card-906', 'fact-card-777', 'fact-card-775',
  'fact-card-511', 'fact-language-2',
  'fact-armenia-1', 'fact-armenia-5',
  'fact-card-813', 'fact-card-845',
  'fact-card-227', 'fact-card-207',
  'fact-technology-2', 'fact-card-565',
  'fact-card-669', 'fact-card-670',
  'fact-card-159', 'fact-card-194', 'fact-card-158',
  'fact-card-804', 'fact-card-796', 'fact-card-789', 'fact-card-787',
  'fact-card-1000', 'fact-card-692', 'fact-card-721', 'fact-card-943',
  'fact-card-958', 'fact-card-930',
  'fact-card-971', 'fact-card-902', 'fact-card-999', 'fact-card-937',
  'fact-card-908', 'fact-card-896',
]
const priority = new Map(picks.map((id, index) => [id, index]))

// Mix the remaining cards by stable ID so related imports do not appear in
// uninterrupted runs. The CMS and local snapshots may arrive in different orders.
function rank(id: string) {
  const pick = priority.get(id)
  if (pick !== undefined) return pick
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 0x9e3779b1)
  return picks.length + (hash >>> 0)
}

// Prepare search text and the mixed topic order once per published revision.
export function createFactDirectory(facts: InterestingFact[]) {
  const groups = new Map<string, InterestingFact[]>(factCategories.map(item => [item.id, []]))
  const keywords = new Map<string, string>()
  const byId = new Map<string, InterestingFact>()
  for (const fact of facts) {
    if (!groups.has(fact.category)) groups.set(fact.category, [])
    const group = groups.get(fact.category)!
    group.push(fact)
    keywords.set(fact.id, normalized([fact.title, fact.text, labels.get(fact.category) || fact.category].join(' ')))
    byId.set(fact.id, fact)
  }
  for (const rows of groups.values()) {
    rows.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id, 'en'))
  }
  const counts = Object.fromEntries([...groups].map(([key, rows]) => [key, rows.length]))
  const mixed: InterestingFact[] = []
  const active = [...groups.values()].filter(rows => rows.length)
  for (let i = 0; active.length; i++) {
    for (let j = 0; j < active.length;) {
      const group = active[j]!
      mixed.push(group[i]!)
      if (group.length === i + 1) active.splice(j, 1)
      else j++
    }
  }
  const positions = new Map(mixed.map((row, i) => [row.id, i]))
  const searches = new Map<string, InterestingFact[]>()
  return ({ q = '', category = '', page = 1, pin = '' } = {}) => {
    const size = 24
    const query = normalized(q)
    const key = JSON.stringify([category, query])
    let rows = category ? groups.get(category) || [] : mixed
    if (query) {
      let matches = searches.get(key)
      if (!matches) {
        matches = rows.filter(item => keywords.get(item.id)!.includes(query))
        if (searches.size >= 24) searches.delete(searches.keys().next().value!)
        searches.set(key, matches)
      }
      rows = matches
    }
    const start = (page - 1) * size
    const target = !category && !query && pin ? byId.get(pin) : undefined
    // An explicit saved link brings its card to the front without loading intervening pages.
    const items = target
      ? (page === 1 ? [target] : []).concat(
          rows.slice(Math.max(0, start - 1), start + size).filter(row => row !== target)
            .slice(page > 1 && positions.get(target.id)! < start - 1 ? 1 : 0)
        ).slice(0, size)
      : rows.slice(start, start + size)
    return {
      items, total: rows.length, count: mixed.length, counts,
      matching: query ? [...new Set(rows.map(item => item.category))] : [],
    }
  }
}
