import { createHash } from 'node:crypto'
import { biographySsml, speechCenturyText, type BiographyVoice } from '../../utils/biographySpeech'

type SpeechConfig = { avoiceUrl?: string; avoiceToken?: string; azureSpeechKey?: unknown; azureSpeechRegion?: unknown; sonaboUrl?: string; sonaboToken?: string }
function speechError(options: { statusCode: number; statusMessage: string; data?: unknown }) {
  return Object.assign(new Error(options.statusMessage), options)
}
function speechEndpoint(address?: string) {
  if (!address) return null
  try {
    const url = new URL(address)
    const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) return null
    if (url.username || url.password || url.search || url.hash) return null
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/v1/audio/speech`
    return url.href
  } catch {
    return null
  }
}
function azureAvailable(config: SpeechConfig) {
  return Boolean(config.azureSpeechKey && /^[a-z0-9-]+$/.test(String(config.azureSpeechRegion || '')))
}
export function armenianSpeechAvailable(config: SpeechConfig) {
  return config.avoiceUrl ? Boolean(speechEndpoint(config.avoiceUrl)) : azureAvailable(config)
}

export function sonaboAvailable(config: SpeechConfig) {
  return Boolean(speechEndpoint(config.sonaboUrl))
}

export async function streamSonaboSpeech(text: string, voice: BiographyVoice, config: SpeechConfig, signal: AbortSignal) {
  const endpoint = speechEndpoint(config.sonaboUrl)
  if (!endpoint) throw speechError({ statusCode: 503, statusMessage: 'Speech streaming is not configured' })
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'audio/mpeg' }
  if (config.sonaboToken) headers.Authorization = `Bearer ${config.sonaboToken}`
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers, redirect: 'error',
      signal: AbortSignal.any([signal, AbortSignal.timeout(270000)]),
      body: JSON.stringify({ input: speechCenturyText(text), voice, stream: true, response_format: 'mp3' }),
    })
    if (response.status === 429) throw speechError({ statusCode: 429, statusMessage: 'Speech service is busy' })
    if (!response.ok || !response.body || !response.headers.get('content-type')?.startsWith('audio/mpeg')) {
      await response.body?.cancel()
      throw new Error('Invalid streaming response')
    }
    return response.body
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 429) throw error
    throw speechError({ statusCode: 502, statusMessage: 'Speech service is temporarily unavailable' })
  }
}

export async function sendSonaboSpeech(event: Parameters<typeof sendStream>[0], text: string, voice: BiographyVoice, config: SpeechConfig) {
  const controller = new AbortController()
  event.node.res.once('close', () => controller.abort())
  const stream = await streamSonaboSpeech(text, voice, config, controller.signal)
  setHeader(event, 'Content-Type', 'audio/mpeg')
  setHeader(event, 'Cache-Control', 'private, no-store, no-transform')
  setHeader(event, 'X-Speech-Provider', 'Sonabo')
  return sendStream(event, stream)
}
const cache = new Map<string, { audio: Buffer; expires: number }>()
const pending = new Map<string, Promise<Buffer>>()

export async function synthesizeArmenianSpeech(text: string, voice: BiographyVoice, config: SpeechConfig, fetcher: typeof fetch = fetch): Promise<Buffer> {
  const avoice = speechEndpoint(config.avoiceUrl)
  if (!avoice && (config.avoiceUrl || !azureAvailable(config))) {
    throw speechError({ statusCode: 503, statusMessage: 'Speech service is not configured', data: { code: 'SPEECH_NOT_CONFIGURED' } })
  }
  const endpoint = avoice ?? `https://${config.azureSpeechRegion}.tts.speech.microsoft.com/cognitiveservices/v1`
  const body = avoice
    ? JSON.stringify({ text: speechCenturyText(text), language: 'hy', instruct: voice })
    : biographySsml(text, voice)
  const key = createHash('sha256').update(`${endpoint}:${body}`).digest('hex')
  const cached = cache.get(key)
  let audio = cached && cached.expires > Date.now() ? cached.audio : undefined
  if (!audio) {
    let request = pending.get(key)
    if (!request) {
      if (pending.size >= 2) throw speechError({ statusCode: 429, statusMessage: 'Speech service is busy' })
      request = (async () => {
        const headers: Record<string, string> = avoice ? {
          'Content-Type': 'application/json',
          Accept: 'audio/wav',
        } : {
          'Ocp-Apim-Subscription-Key': String(config.azureSpeechKey),
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
          'User-Agent': 'FACTUM',
        }
        if (avoice && config.avoiceToken) headers.Authorization = `Bearer ${config.avoiceToken}`
        const response = await fetcher(endpoint, {
          method: 'POST', signal: AbortSignal.timeout(avoice ? 270000 : 30000),
          redirect: 'error', headers, body,
        })
        if (!response.ok) throw new Error('Speech provider unavailable')
        const buffer = Buffer.from(await response.arrayBuffer())
        if (buffer.length < 44 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') throw new Error('Invalid speech audio')
        if (cache.size >= 64) cache.delete(cache.keys().next().value!)
        cache.set(key, { audio: buffer, expires: Date.now() + 3600000 })
        return buffer
      })().finally(() => pending.delete(key))
      pending.set(key, request)
    }
    try { audio = await request } catch {
      throw speechError({ statusCode: 502, statusMessage: 'Speech service is temporarily unavailable' })
    }
  }
  return audio!
}
