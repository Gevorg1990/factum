import { publishedPortraitNote, showPortraitComparison } from '../../data/portraitDisplay'

function personYears(value: string) {
  const normalized = value.trim()
  const match = /^(\d{4})\s*[-–—]$/.exec(normalized) ?? /^ծնվ[.․]\s*(\d{4})$/iu.exec(normalized)
  return match ? `ծնվել է ${match[1]}-ին` : value
}

// Work on the current page's public copy, leaving editorial data and archives intact.
export function publicPerson(data: unknown) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data
  const profile = { ...data } as Record<string, unknown>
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
