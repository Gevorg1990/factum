import { biographyChunks } from './biographySpeech'
import { bookAudioChunks, bookSpeechText } from './library/audio'

export const cmsSpeechPartLimit = 600
export const sonaboCmsOrigin = 'https://factum-amber.vercel.app'
export const sonaboConnectorHost = '127.0.0.1'
export const sonaboConnectorPort = 8767
export const cmsSpeechKinds = ['BOOK', 'PERSON', 'AUTHOR', 'ARTICLE', 'FACT', 'PAGE', 'GEO_ENTRY', 'WORK'] as const

type SpeechSection = { title?: string; text?: string }
type SpeechMaterial = {
  text?: string
  bio?: string
  biographySections?: { title: string; text: string }[]
  timeline?: { date: string; text: string }[]
  answer?: string
  detail?: string
  description?: string
  sections?: SpeechSection[]
}

export function bookChapterSpeechText(bookText: string, title: string) {
  const key = (line: string) => line.trim().replace(/^#{1,6}\s+/, '').replace(/[։.!?…]+$/, '').trim().toLocaleLowerCase('hy')
  const titleKey = key(title)
  if (!titleKey) return ''
  const lines = bookText.split(/\r?\n/)
  const heading = (line: string) => /^\s*#{1,6}\s+/.test(line) || /^գլուխ\s+\S/u.test(key(line))
  const matches = lines.flatMap((line, index) => key(line) === titleKey ? [index] : [])
  if (matches.length !== 1) return ''
  const start = matches[0]!
  if (!heading(lines[start]!) && !heading(lines.slice(0, start).reverse().find(line => line.trim()) || '')) return ''
  const following = lines.slice(start + 1)
  const end = following.findIndex(heading)
  return [lines[start], ...following.slice(0, end < 0 ? following.length : end)]
    .join('\n').replace(/^\s*#{1,6}\s+/, '').trim()
}

export function cmsSpeechParts(kind: string, title: string, data: SpeechMaterial, custom?: string): string[] {
  let parts: string[]
  if (custom !== undefined) {
    parts = [custom]
  } else if (kind === 'BOOK') {
    parts = bookAudioChunks(data.text || '').map(bookSpeechText)
  } else if (kind === 'PERSON') {
    const biographySections = (data.biographySections || [])
      .map(section => ({ title: section.title || '', text: section.text || '' }))
      .filter(section => section.title.trim() || section.text.trim())
    const timeline = (data.timeline || []).filter(event => event.date?.trim() || event.text?.trim())
    const person = { name: title, bio: data.bio, biographySections, timeline }
    parts = data.bio?.trim() || biographySections.length || timeline.length
      ? biographyChunks(person)
      : []
  } else {
    const paragraphs = [data.answer, data.detail, data.text, data.bio, data.description,
      ...(data.sections || []).flatMap(section => [section.title, section.text])].filter(value => value?.trim())
    parts = paragraphs.length ? [title, ...new Set(paragraphs)].join('\n').split(/\n{2,}/) : []
  }

  return parts.flatMap(part => {
    const chunks: string[] = []
    let remainder = part.trim()
    while (remainder.length > cmsSpeechPartLimit) {
      const window = remainder.slice(0, cmsSpeechPartLimit + 1)
      const sentenceEnd = window.slice(0, -1).search(/[։.!?…](?=\s+[^։.!?…]*$)/u) + 1
      const wordEnd = window.search(/\s(?=\S*$)/u)
      let end = sentenceEnd >= cmsSpeechPartLimit / 2 ? sentenceEnd : Math.max(wordEnd, 0) || cmsSpeechPartLimit
      if (/\p{Surrogate}/u.test(remainder[end - 1]!) && /\p{Surrogate}/u.test(remainder[end]!)) end--
      chunks.push(remainder.slice(0, end).trim())
      remainder = remainder.slice(end).trimStart()
    }
    if (remainder) chunks.push(remainder)
    return chunks
  })
}
