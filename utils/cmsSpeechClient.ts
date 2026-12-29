import { recordingPartBytes } from '../shared/bookRecordings'
import type { BiographyVoice } from './biographySpeech'
import { sonaboConnectorHost, sonaboConnectorPort } from './cmsSpeech'

export type CmsSpeechProvider = 'avoice' | 'sonabo' | 'sonabo-mac'

export async function checkSonaboConnection(pairingCode: string, signal: AbortSignal) {
  const code=pairingCode.trim()
  if (!/^[a-f0-9]{32}$/i.test(code)) throw new Error('Տեղադրիր միացման պատուհանում երևացող 32 նիշանոց կոդը։')
  const options: RequestInit & { targetAddressSpace:'loopback' } = {
    method:'POST', signal:AbortSignal.any([signal,AbortSignal.timeout(12000)]),
    credentials:'omit', redirect:'error', cache:'no-store', targetAddressSpace:'loopback',
    headers:{ Authorization:'Bearer '+code },
  }
  const response=await fetch('http://'+sonaboConnectorHost+':'+sonaboConnectorPort+'/status', options)
    .catch(() => { throw new Error('Կապը չի բացվել։ Գործարկիր միացման ծրագիրը և Chrome-ում թույլատրիր տեղային կապը։') })
  if (response.status===404) throw new Error('Բաց է նախկին միացման ծրագիրը։ Վերագործարկիր այն նոր տարբերակով։')
  if (response.status===401) throw new Error('Կոդը սխալ է։ Պատճենիր այն բաց պատուհանից։')
  if (response.status===503) throw new Error('Կոդը ճիշտ է։ Sonabo-ն դեռ պատրաստ չէ։ Սպասիր, մինչև մոդելը բեռնվի։')
  if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) throw new Error('Sonabo-ն չպատասխանեց։')
  const result=await response.json()
  if(result.ready!==true)throw new Error('Sonabo-ի պատրաստ լինելը չհաստատվեց։')
}

export async function fetchCmsSpeechPart(text: string, voice: BiographyVoice, provider: CmsSpeechProvider, pairingCode: string, signal: AbortSignal) {
  const local = provider === 'sonabo-mac'
  const options: RequestInit & { targetAddressSpace?: 'loopback' } = local ? {
    targetAddressSpace: 'loopback', credentials: 'omit', redirect: 'error',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pairingCode.trim()}` },
    body: JSON.stringify({ text, voice }),
  } : {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice, provider }),
  }
  const response = await fetch(local ? `http://${sonaboConnectorHost}:${sonaboConnectorPort}/speech` : '/api/admin/speech-export', {
    ...options, method: 'POST', signal,
  }).catch(cause => {
    if (signal.aborted || !local) throw cause
    throw new Error('MacBook-ի կապը չբացվեց։ Ստուգիր Terminal-ը և Chrome-ում թույլատրիր տեղային կապը։')
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.message || body?.statusMessage || 'Չհաջողվեց պատրաստել հատվածը։')
  }
  const audio = await response.blob()
  if (audio.type !== 'audio/mpeg' || !audio.size) throw new Error('Sonabo-ն չվերադարձրեց MP3 հատվածը։')
  return audio
}

export function uploadBookRecording(audio: Blob, onProgress: (percentage: number) => void, signal?: AbortSignal) {
  return uploadRecording('book', audio, onProgress, signal)
}

export async function uploadRecording(kind: 'book' | 'biography', audio: Blob, onProgress: (percentage: number) => void, signal?: AbortSignal) {
  if(location.hostname==='cognitio.am') {
    if (audio.size > recordingPartBytes) {
      const id = crypto.randomUUID()
      for (let offset = 0; offset < audio.size; offset += recordingPartBytes) {
        const part = audio.slice(offset, offset + recordingPartBytes, 'audio/mpeg')
        const result = await $fetch<{ received: number; url?: string }>('/api/admin/recording-part', {
          method: 'POST', body: part, signal,
          query: { kind, id, offset, size: audio.size },
          headers: { 'Content-Type': 'audio/mpeg' },
          retry: 2, retryDelay: 500, retryStatusCodes: [408, 429, 500, 502, 503, 504],
        })
        if (result.received !== offset + part.size) throw new Error('MP3-ի մի մասը չի պահպանվել։')
        onProgress(Math.floor(100 * result.received / audio.size))
        if (result.received === audio.size && result.url) return result.url
      }
      throw new Error('MP3-ի վերբեռնումը չի ավարտվել։')
    }
    const {hostUpload}=await import('./hostUpload')
    return (await hostUpload<{url:string}>('/api/admin/recording?kind='+kind,audio,'audio/mpeg',onProgress,signal)).url
  }
  const { upload } = await import('@vercel/blob/client')
  const blob = await upload(`factum/${kind}-audio/${crypto.randomUUID()}.mp3`, audio, {
    access: 'public', contentType: 'audio/mpeg', handleUploadUrl: '/api/admin/book-audio-token',
    multipart: audio.size >= 100 * 1024 * 1024,
    onUploadProgress: value => onProgress(Math.round(value.percentage)),
    abortSignal: signal,
  })
  return blob.url
}
