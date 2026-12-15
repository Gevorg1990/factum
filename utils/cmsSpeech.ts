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
  const markdownHeading = /^#{1,6}\s+/
  const numberedHeading = /^\d+[.)։․]\s+(?=\S)/
  const headingText = (line: string) => line.trim().replace(markdownHeading, '').replace(numberedHeading, '')
  const key = (line: string) => headingText(line).replace(/[։.!?…]+$/, '').trim().toLocaleLowerCase('hy')
  const titleKey = key(title)
  if (!titleKey) return ''
  const lines = bookText.split(/\r?\n/)
  // The three dots mark a narration pause. Prose can end in the same
  // punctuation, so only treat structural labels as chapter boundaries.
  const section = /^(?:\S+ (?:մաս|գիրք) [·—] .+|բնաբան|ընծայագիր|առաջաբան|վերջաբան|միջանկյալ պատմություն|\S+ \S+ նամակը .+)$/u
  const explicitHeading = (line: string) => {
    const trimmed = line.trim()
    if (!trimmed) return false
    if (markdownHeading.test(trimmed)) return true
    const label = key(trimmed)
    return /^գլուխ\s+\S/u.test(label) ||
      (trimmed.endsWith('...') && (line === lines[0] || section.test(label)))
  }
  const isNumberedHeading = (line: string) => numberedHeading.test(line.trim())
  const matches = lines.flatMap((line, index) => key(line) === titleKey ? [index] : [])
  if (matches.length !== 1) return ''
  const start = matches[0]!
  const firstLine = lines[start]!
  const isNumberedChapter = isNumberedHeading(firstLine)
  if (!isNumberedChapter && !explicitHeading(firstLine) && !explicitHeading(lines.slice(0, start).reverse().find(line => line.trim()) || '')) return ''
  const following = lines.slice(start + 1)
  const end = following.findIndex(line => explicitHeading(line) || (isNumberedChapter && isNumberedHeading(line)))
  return [headingText(firstLine), ...following.slice(0, end < 0 ? following.length : end)]
    .join('\n').trim()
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
