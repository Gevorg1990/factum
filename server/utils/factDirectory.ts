import type { InterestingFact } from '../../data/facts'
import { factCategories } from '../../data/facts'

const normalized = (value: string) => value.normalize('NFC').toLocaleLowerCase('hy-AM').trim()
const labels = new Map<string, string>(factCategories.map(item => [item.id, item.name]))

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
