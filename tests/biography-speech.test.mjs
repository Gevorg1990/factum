import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { moduleUrl } from './helpers/catalog.mjs'
const require = createRequire(import.meta.url), ts = require('typescript')
const helperUrl = moduleUrl(new URL('../utils/biographySpeech.ts', import.meta.url))
const bioUrl = moduleUrl(new URL('../data/biographies/Viktor_Hambardzumyan_Biography.ts', import.meta.url))
const personUrl = moduleUrl(new URL('../server/utils/biographyPerson.ts', import.meta.url))
const contentUrl = moduleUrl(new URL('../data/content.ts', import.meta.url))
const { armenianPeople } = await import(contentUrl)
const viktor = armenianPeople.find(person => person.id === 'hambardzumyan')
const recordingUrl = moduleUrl(new URL('../shared/bookRecordings.ts', import.meta.url))
const speechUrl = moduleUrl(new URL('../server/utils/armenianSpeech.ts', import.meta.url))
const { synthesizeArmenianSpeech } = await import(speechUrl)
const { biographyChunks, speechCenturyText } = await import(helperUrl)
const { hambardzumyanBiography } = await import(bioUrl)
let config = {}, calls = [], fail = false
const wav = Buffer.alloc(48); wav.write('RIFF'); wav.write('WAVE', 8)
globalThis.__speechTest = {
  sendRedirect: (event, url, code) => ({ url, code }), defineEventHandler: fn => fn, getQuery: event => event.query || {}, readBody: async event => event.body,
  useRuntimeConfig: () => config,
  createError: options => Object.assign(new Error(options.statusMessage), options),
  setHeader: (event, key, value) => { (event.headers ||= {})[key] = value },
  fetch: async (url, options) => { calls.push({ url, options }); if (fail) throw new Error('provider secret details'); return { ok: true, arrayBuffer: async () => wav } },
}
async function load(file) {
  let source = 'const { defineEventHandler, getQuery, readBody, sendRedirect, useRuntimeConfig, createError, setHeader, fetch } = globalThis.__speechTest;\n' + readFileSync(new URL('../server/api/' + file, import.meta.url), 'utf8')
  source = source.replace("'../../utils/biographySpeech'", JSON.stringify(helperUrl)).replace("'../../data/biographies/Viktor_Hambardzumyan_Biography'", JSON.stringify(bioUrl))
  source = source.replace("'../../shared/bookRecordings'", JSON.stringify(recordingUrl)).replace("'../utils/biographyPerson'", JSON.stringify(personUrl))
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  return (await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))).default
}
const get = await load('biography-speech.get.ts'), post = await load('biography-speech.post.ts')
const body = (voice = 'female', part = 0) => ({ body: { personId: 'hambardzumyan', voice, part } })
test('chunks contain exactly the biography prose, without headings or the separate timeline', () => {
  const chunks = biographyChunks(hambardzumyanBiography)
  assert.ok(chunks.length > 1)
  assert.ok(chunks.every(part => part.length <= 1400))
  assert.ok(chunks[0].length <= 320, 'the first request stays short to reduce startup delay')
  const text = chunks.join(' ').replace(/\s+/g, ' ')
  const normalize = text => text.replace(/\s+/g, ' ').trim()
  assert.ok(text.includes(normalize(hambardzumyanBiography.bio)))
  for (const section of hambardzumyanBiography.biographySections) assert.ok(text.includes(normalize(section.text)))
  assert.equal(text, normalize([hambardzumyanBiography.bio, ...hambardzumyanBiography.biographySections.map(s => s.text)].join(' ')))
})
test('retired provider settings cannot be used to synthesize speech', async () => {
  const legacy = { azureSpeechKey: 'private-key', azureSpeechRegion: 'westeurope' }
  await assert.rejects(synthesizeArmenianSpeech('Հայերեն', 'male', legacy, globalThis.__speechTest.fetch),
    error => error.statusCode === 503 && error.data.code === 'SPEECH_NOT_CONFIGURED')
  assert.equal(calls.length, 0)
})
test('only published MP3s are playable, even with synthesis credentials configured', async () => {
  config = { avoiceUrl: 'https://voice.example', avoiceToken: 'private-key', sonaboUrl: 'https://sonabo.example' }
  const query = { personId: 'hambardzumyan' }
  assert.deepEqual(await get({ query }), { available: false, chunks: 0 })
  await assert.rejects(post(body()), error => error.statusCode === 404)
  const url = 'https://abc.public.blob.vercel-storage.com/factum/biography-audio/11111111-2222-3333-4444-555555555555.mp3'
  try {
    viktor.audioRecordings = { female: url, male: 'https://example.org/wrong.mp3' }
    assert.deepEqual(await get({ query }), { available: true, chunks: 1 })
    assert.deepEqual(await post(body()), { url, code: 303 })
    await assert.rejects(post(body('male')), error => error.statusCode === 404)
    assert.equal(calls.length, 0)
  } finally {
    delete viktor.audioRecordings
  }
})
test('rejects unpublished people, arbitrary voices, invalid parts and missing bodies', async () => {
  for (const invalid of [null, {}, { personId: 'einstein', voice: 'female', part: 0 }, { personId: 'hambardzumyan', voice: '<voice>', part: 0 }, { personId: 'hambardzumyan', voice: 'male', part: -1 }, { personId: 'hambardzumyan', voice: 'male', part: '0' }, { personId: 'hambardzumyan', voice: 'male', part: 999 }]) {
    await assert.rejects(post({ body: invalid }), error => error.statusCode === 400)
  }
  assert.equal(calls.length, 0)
})
// Other sections still use the shared synthesizer independently of the biography player.
const synth = (voice = 'female', part = 0) => synthesizeArmenianSpeech(biographyChunks(viktor)[part], voice, config, globalThis.__speechTest.fetch)
test('returns WAV, keeps credentials server-side and caches each voice independently', async () => {
  assert.deepEqual(await synth(), wav)
  assert.equal(calls[0].url, 'https://voice.example/v1/audio/speech')
  assert.equal(calls[0].options.headers.Authorization, 'Bearer private-key')
  assert.equal(calls[0].options.headers.Accept, 'audio/wav')
  assert.equal(JSON.parse(calls[0].options.body).instruct, 'female')
  await synth(); assert.equal(calls.length, 1)
  await synth('male'); assert.equal(calls.length, 2)
  assert.equal(JSON.parse(calls[1].options.body).instruct, 'male')
})
test('provider failures return a safe retriable error and are not cached', async () => {
  fail = true
  await assert.rejects(synth('male', 1), error => error.statusCode === 502 && !error.message.includes('secret'))
  const before = calls.length; fail = false
  await synth('male', 1); assert.equal(calls.length, before + 1)
})
test('Roman centuries are pronounced in Armenian while other Roman labels are preserved', () => {
  for (const [text, spoken] of [['XX դարի', 'քսաներորդ դարի'], ['XIX դարում', 'տասնիններորդ դարում'], ['XXI դար', 'քսանմեկերորդ դար'], ['IV դար', 'չորրորդ դար'], ['XIX–XX դարերի', 'տասնիններորդ–քսաներորդ դարերի']]) {
    assert.ok(speechCenturyText(text).includes(spoken))
  }
  assert.ok(speechCenturyText('XX և Au, Fe').includes('XX և Au, Fe'))
  const text = 'Նա XX դարի գիտնական էր։'
  speechCenturyText(text)
  assert.equal(text, 'Նա XX դարի գիտնական էր։')
})
test('every biography yields just the narrative for the CMS, never synthesized audio on the public route', async () => {
  for (const person of armenianPeople) {
    const status = await get({ query: { personId: person.id } })
    assert.equal(status.available, false, person.id)
    assert.equal(status.chunks, 0, person.id)
    const prose = [person.bio, ...(person.biographySections || []).map(s => s.text)].join(' ').trim()
    assert.equal(biographyChunks(person).join(' ').replace(/\s+/gu, ' '), prose.replace(/\s+/gu, ' '), person.id)
  }
  for (const personId of ['einstein', 'vazgen-sargsyan', 'unknown', undefined]) {
    await assert.rejects(async () => get({ query: { personId } }), error => error.statusCode === 404)
  }
})

test('the shared synthesizer supports local AVoice', async () => {
  config = { avoiceUrl: 'http://127.0.0.1:8765' }
  assert.deepEqual(await synth(), wav)
  assert.equal(calls.at(-1).url, 'http://127.0.0.1:8765/v1/audio/speech')
  assert.deepEqual(JSON.parse(calls.at(-1).options.body), {
    text: biographyChunks(viktor)[0], language: 'hy', instruct: 'female',
  })
})
