import { publishedPortraitNote, showPortraitComparison } from '../../data/portraitDisplay'
import { personSearchName } from './personDirectorySearch'

// Apply the same verified destinations to older published snapshots and
// work pages. Leave later editorial links and private drafts untouched.
const updatedSources = new Map([
  ['https://old.parliament.am/parliament.php/parliament.php?id=parliament&lang=arm&view=print', {name:'Միջխորհրդարանական միություն · ՀՀ ԱԺ 1999 թ․ ընտրությունները', url:'https://data.ipu.org/parliament/am/AM-LC01/election/AM-LC01-E19990530/'}],
  ['https://cms.uww.org/person/armen-nazarian', {url:'https://uww.org/people/armen-nazarian'}],
  ['https://cms.uww.org/athletes/aleksanyan-artur', {url:'https://uww.org/athletes/aleksanyan-artur'}],
])
const eurovision = {name:'Եվրատեսիլ · Արամ MP3, Հայաստան, 2014', url:'https://www.eurovision.com/eurovision-song-contest/copenhagen-2014/participants/aram-mp3-1/'}
function publicSource(source:unknown) {
  if (!source || typeof source !== 'object' || !('url' in source) || typeof source.url !== 'string') return source
  const update = updatedSources.get(source.url)
  return update ? {...source,...update} : source
}
function updateSources(item:Record<string,unknown>) {
  if (item.source) item.source = publicSource(item.source)
  if (Array.isArray(item.sources)) item.sources = item.sources.map(publicSource)
  if ((item.id ?? item.personId) !== 'aram-sargsyan') return
  const primary = item.source as {url?:string}|undefined
  const others = Array.isArray(item.sources) ? item.sources : []
  if (primary?.url === eurovision.url || others.some(s => s?.url === eurovision.url)) return
  if (primary?.url === 'https://armenpress.am/hy/article/783738') {
    item.source = eurovision
    item.sources = [primary,...others]
  } else if (others.some(s => s?.url === 'https://armenpress.am/hy/article/783738')) {
    item.sources = [eurovision,...others]
  }
}

export function publicWork(data:unknown) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data
  const work = { ...data } as Record<string,unknown>
  updateSources(work)
  return work
}

function personYears(value: string) {
  const normalized = value.trim()
  const match = /^(\d{4})\s*[-–—]$/.exec(normalized) ?? /^ծնվ[.․]\s*(\d{4})$/iu.exec(normalized)
  return match ? `ծնվել է ${match[1]}-ին` : value
}

// Work on the current page's public copy, leaving editorial data and archives intact.
export function publicPerson(data: unknown) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data
  const profile = { ...data } as Record<string, unknown>
  if (typeof profile.name === 'string') profile.name = personSearchName(profile.id,profile.name)
  updateSources(profile)
  if (typeof profile.years === 'string') profile.years = personYears(profile.years)
  if (typeof profile.portraitNote === 'string') {
    const note = publishedPortraitNote(profile.id, profile.portrait, profile.portraitNote)
    if (note) profile.portraitNote = note
    else delete profile.portraitNote
  }
  delete profile.biographyDocument
  if (profile.portraitOriginal && !showPortraitComparison(profile.id, profile.portrait)) delete profile.portraitOriginal
  // Detailed works are fetched separately from the published WORK records.
  delete profile.workInformation
  return profile
}
