import type { Person } from '../data/personTypes'

export type BiographyVoice = 'female' | 'male'

const romanCenturies = 'I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI XXII XXIII XXIV XXV XXVI XXVII XXVIII XXIX XXX'.split(' ')
const centuryNames = 'առաջին երկրորդ երրորդ չորրորդ հինգերորդ վեցերորդ յոթերորդ ութերորդ իններորդ տասներորդ տասնմեկերորդ տասներկուերորդ տասներեքերորդ տասնչորսերորդ տասնհինգերորդ տասնվեցերորդ տասնյոթերորդ տասնութերորդ տասնիններորդ քսաներորդ քսանմեկերորդ քսաներկուերորդ քսաներեքերորդ քսանչորսերորդ քսանհինգերորդ քսանվեցերորդ քսանյոթերորդ քսանութերորդ քսանիններորդ երեսուներորդ'.split(' ')

export function speechCenturyText(text: string): string {
  return text.replace(/(?<![A-Za-zԱ-Ֆա-ֆև])([IVX]+)(?:\s*[–—-]\s*([IVX]+))?\s*(դար[ա-ֆ]*)/gu, (original, first: string, last: string | undefined, suffix: string) => {
    const from = centuryNames[romanCenturies.indexOf(first)]
    const to = last ? centuryNames[romanCenturies.indexOf(last)] : undefined
    if (!from || (last && !to)) return original
    return `${from}${to ? `–${to}` : ''} ${suffix}`
  })
}

export function biographyChunks(person: Partial<Person>): string[] {
  // The public reader and CMS recordings share just the narrative prose.
  const paragraphs = [person.bio, ...(person.biographySections || []).map(section => section.text)]
  const chunks: string[] = []
  let chunk = ''
  for (const paragraph of paragraphs) {
    if (!paragraph?.trim()) continue
    for (const word of paragraph.split(/\s+/u).filter(Boolean)) {
      const limit = chunks.length === 0 ? 320 : 1000
      if (chunk.trim() && chunk.length + word.length > limit) { chunks.push(chunk.trim()); chunk = '' }
      chunk += `${word} `
      // Start with one short sentence instead of synthesizing a minute of speech
      // before playback can begin. Following parts can load during this sentence.
      if (!chunks.length && chunk.trim().length >= 120 && /[։.!?]$/.test(word)) {
        chunks.push(chunk.trim())
        chunk = ''
      }
    }
    chunk += '\n'
  }
  if (chunk.trim()) chunks.push(chunk.trim())
  return chunks
}
