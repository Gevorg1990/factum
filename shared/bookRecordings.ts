import type { BiographyVoice } from '../utils/biographySpeech'

export type VoiceRecordings = Partial<Record<BiographyVoice, string>>
export type BookRecordings = VoiceRecordings
export type BookAudioChapter = { id: string; title: string; recordings: BookRecordings }
export const bookRecordingVoices = ['male', 'female'] as const
export const recordingPartBytes = 768 * 1024
export const bookRecordingMaxBytes = 400 * 1024 * 1024
export const bookAudioChapterLimit = 200
export const bookAudioChapterTitleLimit = 160

const filename = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.mp3$/
const host = /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/

export function isRecordingPath(value: string, kind: 'book' | 'biography') {
  const prefix = 'factum/' + kind + '-audio/'
  return value.startsWith(prefix) && filename.test(value.slice(prefix.length))
}
export function isBookRecordingPath(value: string) {
  return isRecordingPath(value, 'book')
}

function recordingPath(url: unknown, kind: 'book' | 'biography') {
  if (typeof url !== 'string') return undefined
  try {
    const value = new URL(url)
    const path = value.pathname.slice(1)
    if (value.protocol === 'https:' && (host.test(value.host) || value.host === 'cognitio.am') && !value.username && !value.password &&
        !value.search && !value.hash && isRecordingPath(path, kind) && value.href === url) return path
  } catch {
    return undefined
  }
}

export const biographyRecordingPath = (url: unknown) => recordingPath(url, 'biography')
export const bookRecordingPath = (url: unknown) => recordingPath(url, 'book')

export function publishedBookRecordings(value: unknown): BookRecordings {
  if (!value || typeof value !== 'object') return {}
  const result: BookRecordings = {}
  for (const voice of bookRecordingVoices) {
    const url = (value as Record<string, unknown>)[voice]
    if (typeof url === 'string' && bookRecordingPath(url)) result[voice] = url
  }
  return result
}

export function publishedBookAudioChapters(value: unknown): BookAudioChapter[] {
  if (!Array.isArray(value)) return []
  const chapters: BookAudioChapter[] = []
  for (const chapter of value.slice(0, bookAudioChapterLimit)) {
    if (!chapter || typeof chapter.id !== 'string' || typeof chapter.title !== 'string') continue
    const recordings = publishedBookRecordings(chapter.recordings)
    if (recordings.male || recordings.female) chapters.push({ id: chapter.id, title: chapter.title, recordings })
  }
  return chapters
}
