import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import test from 'node:test'
import ffmpeg from 'ffmpeg-static'
import { createError, defineEventHandler } from 'h3'
import { encodeCmsSpeechMp3 } from '../server/utils/cmsSpeechMp3'
import { bookChapterSpeechText, cmsSpeechPartLimit, cmsSpeechParts } from '../utils/cmsSpeech'

test('chapter export selects only the matching Armenian or Markdown chapter', () => {
  const book = 'ԳԻՐՔ\n\nԳԼՈՒԽ ԱՌԱՋԻՆ...\n\nՍԿԻԶԲ...\n\nԱռաջին հատվածը։\n\nԳԼՈՒԽ ԵՐԿՐՈՐԴ։\n\nԵրկրորդ հատվածը։'
  assert.equal(bookChapterSpeechText(book, 'Սկիզբ'), 'ՍԿԻԶԲ...\n\nԱռաջին հատվածը։')
  assert.equal(bookChapterSpeechText(book, 'Գլուխ երկրորդ'), 'ԳԼՈՒԽ ԵՐԿՐՈՐԴ։\n\nԵրկրորդ հատվածը։')
  assert.equal(bookChapterSpeechText('# Առաջին\nՏեքստ։\n# Երկրորդ\nՏեքստ։', 'Առաջին'), 'Առաջին\nՏեքստ։')
  assert.equal(bookChapterSpeechText('# Կրկնվող\nՏեքստ։\n# Կրկնվող\nՏեքստ։', 'Կրկնվող'), '')
  assert.equal(bookChapterSpeechText(book, 'Առաջին հատվածը'), '')
})

test('plain section titles with narration pauses delimit chapters without splitting prose', () => {
  const text = 'Բնաբան...\n\nՍկիզբ։\n\nԱռաջին մաս · Գլուխ 1...\n\nՆա լռեց...\n\nՀետո խոսեց։\n\nՎերջաբան...\n\nԱվարտ։'
  assert.equal(bookChapterSpeechText(text, 'Բնաբան'), 'Բնաբան...\n\nՍկիզբ։')
  assert.equal(bookChapterSpeechText(text, 'Առաջին մաս · Գլուխ 1'), 'Առաջին մաս · Գլուխ 1...\n\nՆա լռեց...\n\nՀետո խոսեց։')
  assert.equal(bookChapterSpeechText(text, 'Վերջաբան...'), 'Վերջաբան...\n\nԱվարտ։')
})

test('chapter export fills numbered poems from Ծիածան. ընտիր by title', () => {
  const book = '1. Կայծեր\r\n\r\nՀոգւոյս դափ ու թմբուկի\r\n\r\n2. Ցայգանվագ\r\n\r\nՄյուս բանաստեղծության տողը։'
  assert.equal(bookChapterSpeechText(book, 'Կայծեր'), 'Կայծեր\n\nՀոգւոյս դափ ու թմբուկի')
  assert.equal(bookChapterSpeechText(book, '1. Կայծեր'), 'Կայծեր\n\nՀոգւոյս դափ ու թմբուկի')
  assert.equal(bookChapterSpeechText(book, 'Ցայգանվագ'), 'Ցայգանվագ\n\nՄյուս բանաստեղծության տողը։')
  assert.equal(bookChapterSpeechText(book, 'Հոգւոյս դափ ու թմբուկի'), '')
  assert.equal(bookChapterSpeechText('1. Կայծեր\nԱռաջին։\n2. Կայծեր\nԵրկրորդ։', 'Կայծեր'), '')
  assert.equal(bookChapterSpeechText('# Առաջին\n1. Ցանկի կետ\n# Երկրորդ', 'Առաջին'), 'Առաջին\n1. Ցանկի կետ')
})

test('CMS export uses full editor text, biography sections and custom overrides', () => {
  const book = cmsSpeechParts('BOOK', 'Գիրք', { text: 'և բառ։ '.repeat(400) })
  assert.ok(book.length > 1)
  assert.equal(book.join(' '), 'եվ բառ։ '.repeat(400).trim())
  assert.ok(book.every(part => part.length <= cmsSpeechPartLimit))
  assert.equal(cmsSpeechParts('PERSON', 'Անի', {
    bio: 'Կենսագրություն։', biographySections: [{ title: 'Կրթություն', text: 'Սովորել է Երևանում։' }],
    timeline: [{ date: '2020', text: 'Սկսել է աշխատել։' }],
  }).join(' ').replace(/\s+/gu, ' '), 'Կենսագրություն։ Սովորել է Երևանում։')
  assert.deepEqual(cmsSpeechParts('PERSON', 'Անի', {
    biographySections: [{ title: 'Կրթություն', text: '' }], timeline: [{ date: '2020', text: 'Աշխատանք' }],
  }), [])
  assert.deepEqual(cmsSpeechParts('BOOK', 'Գիրք', { text: 'Գրքի տեքստ։' }, 'Առանձին տեքստ։'), ['Առանձին տեքստ։'])
  assert.deepEqual(cmsSpeechParts('PERSON', 'Անի', {}), [])
  const word = 'ա'.repeat(599) + '😀' + 'բ'.repeat(700)
  const chunks = cmsSpeechParts('PAGE', '', {}, word)
  assert.equal(chunks.join(''), word)
  assert.ok(chunks.every(part => part.isWellFormed() && part.length <= cmsSpeechPartLimit))
})

test('exported MP3 segments join into a decodable single file', async () => {
  assert.ok(ffmpeg)
  const run = promisify(execFile)
  const dir = await mkdtemp(join(tmpdir(), 'factum-test-cms-audio-'))
  try {
    const { stdout: wav } = await run(ffmpeg, ['-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.8', '-f', 'wav', 'pipe:1'], { encoding: 'buffer' })
    const first = await encodeCmsSpeechMp3(wav, 'wav')
    const second = await encodeCmsSpeechMp3(first, 'mp3')
    assert.ok(first[0] === 0xff && second[0] === 0xff)
    const output = join(dir, 'combined.mp3')
    await writeFile(output, Buffer.concat([first, second]))
    const { stdout } = await run(ffmpeg, ['-v', 'error', '-xerror', '-i', output, '-f', 's16le', 'pipe:1'], { encoding: 'buffer' })
    assert.ok(stdout.length > 1.5 * 24000 * 2)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('only CMS editors can request an MP3 segment from a configured voice provider', async ({ mock }) => {
  assert.ok(ffmpeg)
  const { stdout: wav } = await promisify(execFile)(ffmpeg,
    ['-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.2', '-f', 'wav', 'pipe:1'],
    { encoding: 'buffer' })
  const config = {
    azureSpeechKey: 'test-key', azureSpeechRegion: 'westeurope', avoiceUrl: '', avoiceToken: 'test-token',
    sonaboUrl: '', sonaboToken: 'sonabo-test-token',
  }
  const globals = {
    createError, defineEventHandler,
    readBody: (event: { body: unknown }) => event.body,
    setHeader: (event: { headers: Map<string, string> }, name: string, value: string) => event.headers.set(name, value),
    useRuntimeConfig: () => config,
  }
  Object.assign(globalThis, globals)
  try {
    const { default: handler } = await import('../server/api/admin/speech-export.post')
    const event = {
      context: { factumUser: { role: 'USER' } }, node: { res: new EventEmitter() },
      body: { text: 'Բարի լույս։', voice: 'female', provider: 'azure' }, headers: new Map(),
    }
    const request = event as unknown as Parameters<typeof handler>[0]
    const provider = mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
      if (url === 'https://sonabo.example/v1/audio/speech') {
        assert.deepEqual(JSON.parse(String(options.body)), {
          input: 'Բարի լույս։', voice: 'female', stream: true, response_format: 'mp3',
        })
        assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer sonabo-test-token')
        const mp3 = await encodeCmsSpeechMp3(wav, 'wav')
        return new Response(Uint8Array.from(mp3), { headers: { 'Content-Type': 'audio/mpeg' } })
      }
      if (url === 'https://voice.example/v1/audio/speech') {
        assert.deepEqual(JSON.parse(String(options.body)), { text: 'Բարի լույս։', language: 'hy', instruct: 'female' })
        assert.equal(new Headers(options.headers).get('Authorization'), 'Bearer test-token')
      } else {
        assert.equal(url, 'https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1')
        assert.match(String(options.body), /hy-AM-AnahitNeural/)
      }
      return new Response(Uint8Array.from(wav))
    })
    await assert.rejects(async () => handler(request), { statusCode: 403 })
    assert.equal(provider.mock.callCount(), 0)
    event.context.factumUser.role = 'EDITOR'
    const audio = await handler(request)
    assert.equal(provider.mock.callCount(), 1)
    assert.equal(event.headers.get('Content-Type'), 'audio/mpeg')
    assert.ok(Buffer.isBuffer(audio) && audio[0] === 0xff)
    event.body.provider = 'avoice'
    await assert.rejects(async () => handler(request), { statusCode: 503 })
    assert.equal(provider.mock.callCount(), 1)
    config.avoiceUrl = 'https://voice.example'
    const avoice = await handler(request)
    assert.equal(provider.mock.callCount(), 2)
    assert.ok(Buffer.isBuffer(avoice) && avoice[0] === 0xff)
    event.body.provider = 'sonabo'
    await assert.rejects(async () => handler(request), { statusCode: 503 })
    config.sonaboUrl = 'https://sonabo.example'
    const sonabo = await handler(request)
    assert.equal(provider.mock.callCount(), 3)
    assert.ok(Buffer.isBuffer(sonabo) && sonabo[0] === 0xff)
  } finally {
    for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key)
  }
})
