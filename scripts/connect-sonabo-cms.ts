import { randomBytes, timingSafeEqual } from 'node:crypto'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { pathToFileURL } from 'node:url'
import { cmsSpeechPartLimit, sonaboCmsOrigin, sonaboConnectorHost as host, sonaboConnectorPort as port } from '../utils/cmsSpeech'
import { speechCenturyText } from '../utils/biographySpeech'
import { bufferCmsSpeech, encodeCmsSpeechMp3 } from '../server/utils/cmsSpeechMp3'

const maxBodyBytes = 8192

function reply(response: ServerResponse, status: number, message: string) {
  response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ message }))
}

function authorized(header: string | undefined, token: string) {
  const actual = Buffer.from(header || '')
  const expected = Buffer.from(`Bearer ${token}`)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

async function parsePart(request: IncomingMessage) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json' ||
    Number(request.headers['content-length']) > maxBodyBytes) return undefined
  const chunks: Buffer[] = []
  let total = 0
  for await (const value of request.iterator({ destroyOnReturn: false })) {
    const buffer = Buffer.isBuffer(value) ? value : Buffer.from(value)
    total += buffer.length
    if (total > maxBodyBytes) return undefined
    chunks.push(buffer)
  }
  const part = JSON.parse(Buffer.concat(chunks, total).toString('utf8'))
  if (typeof part?.text !== 'string' || !part.text.trim() || part.text.length > cmsSpeechPartLimit ||
    (part.voice !== 'male' && part.voice !== 'female')) return undefined
  return { input: speechCenturyText(part.text), voice: part.voice }
}

export function createSonaboConnector(origin: string, token: string, upstream = fetch) {
  let busy = false
  return createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('Vary', 'Origin')
    if (request.headers.host !== `${host}:${port}` || request.headers.origin !== origin) {
      return reply(response, 403, 'CMS-ի հասցեն թույլատրված չէ։')
    }
    response.setHeader('Access-Control-Allow-Origin', origin)
    if (request.url !== '/speech' && request.url !== '/status') return reply(response, 404, 'Հասցեն սխալ է։')
    if (request.method === 'OPTIONS') {
      if (request.headers['access-control-request-private-network'] === 'true') {
        response.setHeader('Access-Control-Allow-Private-Network', 'true')
      }
      response.writeHead(204, {
        'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'authorization, content-type',
      }).end()
      return
    }
    if (request.method !== 'POST') return reply(response, 405, 'Հարցման տեսակը սխալ է։')
    if (!authorized(request.headers.authorization, token)) return reply(response, 401, 'Ստուգիր Terminal-ում երևացող միացման կոդը։')
    if (request.url === '/status') {
      try {
        const health = await upstream('http://127.0.0.1:8766/healthz', {
          method:'GET', signal:AbortSignal.timeout(5000), redirect:'error',
        })
        const info = health.ok ? await health.json() : null
        if (info?.ok === true && info.model === 'sonabo-v1') {
          response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ready:true }))
          return
        }
      } catch {
        // The connector can be running before the model finishes loading.
      }
      return reply(response, 503, 'Միացման կոդը ճիշտ է։ Գործարկիր Sonabo-ն կամ սպասիր, մինչև մոդելը բեռնվի։')
    }
    if (busy) return reply(response, 429, 'Sonabo-ն զբաղված է։ Փորձիր մի փոքր ուշ։')

    busy = true
    const disconnect = new AbortController()
    response.once('close', () => disconnect.abort())
    const signal = AbortSignal.any([disconnect.signal, AbortSignal.timeout(90000)])
    try {
      const part = await parsePart(request).catch(() => undefined)
      if (!part) return reply(response, 400, 'Տեքստը կամ ձայնը սխալ է։')
      const audio = await upstream('http://127.0.0.1:8766/v1/audio/speech', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ ...part, stream: true, response_format: 'mp3' }), redirect: 'error', signal,
      })
      if (audio.status === 429) {
        await audio.body?.cancel()
        return reply(response, 429, 'Sonabo-ն զբաղված է։ Փորձիր մի փոքր ուշ։')
      }
      if (!audio.ok || !audio.body || audio.headers.get('content-type')?.split(';')[0] !== 'audio/mpeg') {
        await audio.body?.cancel()
        return reply(response, 502, 'Sonabo-ն ձայն չվերադարձրեց։ Ստուգիր, որ այն միացված է։')
      }
      const mp3 = await encodeCmsSpeechMp3(await bufferCmsSpeech(audio.body), 'sonabo-local', signal)
      response.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Content-Length': mp3.length }).end(mp3)
    } catch {
      if (!response.destroyed) reply(response, 502, 'Չհաջողվեց կապվել Sonabo-ի հետ կամ պատրաստել հատվածը։')
    } finally {
      busy = false
    }
  })
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const origin = process.env.SONABO_CMS_ORIGIN || (process.argv.includes('--vercel') ? 'https://factum-amber.vercel.app' : sonaboCmsOrigin)
  const url = new URL(origin)
  if (url.protocol !== 'https:' || url.origin !== origin) throw new Error('SONABO_CMS_ORIGIN must be an HTTPS origin')
  const token = randomBytes(16).toString('hex')
  const connector = createSonaboConnector(origin, token)
  connector.headersTimeout = 10000
  connector.requestTimeout = 15000
  connector.on('error', (error: NodeJS.ErrnoException) => {
    console.error(error.code === 'EADDRINUSE' ? 'Միացման ծրագիրն արդեն բաց է։ Օգտագործիր բաց պատուհանի կոդը կամ նախ անջատիր նախորդ կապը։' : 'Չհաջողվեց գործարկել Sonabo-ի միացման ծրագիրը։')
    process.exitCode = 1
  })
  connector.listen(port, host, () => {
    console.log(`CMS՝ ${origin}/admin`)
    console.log(`Sonabo-ի միացման կոդը՝ ${token}`)
    console.log('Պատուհանը բաց պահիր մինչև աշխատանքի ավարտը։ Կանգնեցնելու համար սեղմիր Ctrl+C։')
  })
}
