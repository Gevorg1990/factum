import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
const require = createRequire(import.meta.url), vue = require('vue'), ts = require('typescript')
const { parse, compileScript } = require('@vue/compiler-sfc')
const { descriptor } = parse(readFileSync(new URL('../components/BiographyReader.client.vue', import.meta.url), 'utf8'))
const script = compileScript(descriptor, { id: 'biography-player-test' })
const code = ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const tick = () => new Promise(resolve => setImmediate(resolve))
function setup(personId = 'hambardzumyan', audioRecordings) {
  const mounted = [], unmounted = [], requests = [], statusRequests = []
  let fetcher = async () => ({ ok: true, blob: async () => new Blob(['audio']) })
  const exports = {}
  runInNewContext(code, {
    exports, ...vue, require: name => name === 'vue' ? vue : {},
    onMounted: fn => mounted.push(fn), onBeforeUnmount: fn => unmounted.push(fn),
    $fetch: async (...args) => { statusRequests.push(args); return { available: true, chunks: 3 } },
    fetch: async (...args) => { requests.push(args); return fetcher(...args) },
    URL, AbortController, Blob, DOMException,
  })
  const reader = exports.default.setup({ person: { id: personId, audioRecordings } }, { expose() {} })
  const audio = { plays: 0, async play() { this.plays++ }, pause() {}, load() {}, removeAttribute() {} }
  reader.player.value = audio
  mounted.forEach(fn => fn())
  return { reader, audio, requests, statusRequests, setFetcher: fn => { fetcher = fn }, dispose: () => unmounted.forEach(fn => fn()) }
}
test('the next biography part loads during playback and is reused without a second request', async () => {
  const app = setup(); await tick()
  await app.reader.play(); await tick()
  assert.deepEqual(app.requests.map(([, request]) => JSON.parse(request.body).part), [0, 1])
  assert.equal(app.reader.state.value, 'reading')
  app.reader.next(); await tick()
  assert.deepEqual(app.requests.map(([, request]) => JSON.parse(request.body).part), [0, 1, 2])
  assert.equal(app.audio.plays, 2)
  app.dispose()
})
test('stopping aborts the prepared part and cannot restart playback when it arrives', async () => {
  const app = setup(); await tick()
  let resolve
  app.setFetcher(async (url, request) => JSON.parse(request.body).part === 1
    ? new Promise(done => { resolve = done })
    : ({ ok: true, blob: async () => new Blob(['first audio']) }))
  await app.reader.play()
  app.reader.stop()
  assert.equal(app.requests[1][1].signal.aborted, true)
  resolve({ ok: true, blob: async () => new Blob(['late audio']) }); await tick()
  assert.equal(app.audio.plays, 1)
  assert.equal(app.reader.state.value, 'idle')
  app.dispose()
})
test('each profile sends its person ID for both metadata and narration', async () => {
  for (const personId of ['komitas', 'tumanyan', 'abovyan']) {
    const app = setup(personId); await tick()
    await app.reader.play()
    assert.equal(app.statusRequests[0][1].query.personId, personId)
    assert.equal(JSON.parse(app.requests[0][1].body).personId, personId)
    app.dispose()
  }
})

test('one uploaded voice streams on demand without requesting generated audio', async () => {
  const female = 'https://example.public.blob.vercel-storage.com/factum/biography-audio/11111111-2222-3333-4444-555555555555.mp3'
  const app = setup('komitas', { female })
  await tick()
  assert.equal(app.reader.voice.value, 'female')
  assert.equal(app.reader.voices.value.length, 1)
  assert.equal(app.audio.src, undefined)
  await app.reader.play()
  assert.equal(app.audio.src, female)
  assert.equal(app.reader.state.value, 'reading')
  app.reader.pause()
  app.reader.speed.value = 1.5
  await app.reader.play()
  assert.equal(app.audio.playbackRate, 1.5)
  assert.equal(app.audio.plays, 2)
  app.reader.next()
  assert.equal(app.reader.state.value, 'idle')
  assert.equal(app.statusRequests.length + app.requests.length, 0)
  app.dispose()
})
test('switching uploaded voices seeks proportionally before playing and preserves pause and speed', async () => {
  const male = 'https://example.public.blob.vercel-storage.com/factum/biography-audio/11111111-2222-3333-4444-555555555555.mp3'
  const female = male.replace('11111111','22222222')
  const app = setup('tumanyan', { male, female })
  const { reader, audio } = app
  reader.voice.value = 'female'
  await tick()
  assert.equal(audio.src, undefined)
  reader.voice.value = 'male'
  await tick()
  await reader.play()
  assert.equal(audio.src, male)
  Object.assign(audio, { currentTime: 36, duration: 90, readyState: 4 })
  reader.speed.value = 1.5
  reader.voice.value = 'female'
  await tick()
  assert.equal(reader.state.value, 'loading')
  assert.equal(audio.plays, 1)
  assert.equal(audio.src, female)
  audio.duration = 100
  audio.onloadedmetadata()
  await tick()
  assert.equal(audio.currentTime, 40)
  assert.equal(audio.playbackRate, 1.5)
  assert.equal(audio.plays, 2)
  assert.equal(reader.state.value, 'reading')
  reader.pause()
  audio.currentTime = 70
  reader.voice.value = 'male'
  await tick()
  audio.duration = 90
  audio.onloadedmetadata()
  assert.ok(Math.abs(audio.currentTime - 63) < 0.01)
  assert.equal(audio.plays, 2)
  assert.equal(reader.state.value, 'paused')
  await reader.play()
  assert.equal(audio.plays, 3)
  audio.error = { code: 2 }
  reader.playbackError()
  assert.equal(reader.state.value, 'idle')
  assert.ok(reader.error.value)
  assert.equal(app.statusRequests.length + app.requests.length, 0)
  app.dispose()
})

test('switching within a generated part cancels the old prefetch and never requests the start again', async () => {
  const app = setup('sevak-khanagyan')
  const { reader, audio, requests } = app
  await tick()
  await reader.play()
  reader.next()
  await tick()
  Object.assign(audio, { currentTime: 14, duration: 40, readyState: 4 })
  reader.voice.value = 'female'
  await tick()
  assert.ok(requests[2][1].signal.aborted)
  assert.equal(audio.plays, 2)
  audio.duration = 60
  audio.onloadedmetadata()
  await tick()
  assert.equal(audio.currentTime, 21)
  assert.equal(audio.plays, 3)
  assert.equal(reader.state.value, 'reading')
  const sequence = requests.map(([, r]) => JSON.parse(r.body)).map(r => [r.part, r.voice])
  assert.deepEqual(sequence, [[0,'male'], [1,'male'], [2,'male'], [1,'female'], [2,'female']])
  reader.stop()
  await reader.play()
  assert.equal(JSON.parse(requests[5][1].body).part, 0)
  app.dispose()
})

test('rapid changes retain the original position and stop invalidates pending seeks', async () => {
  const app = setup('tumanyan', { male: 'male.mp3', female: 'female.mp3' })
  const { reader, audio } = app
  await reader.play()
  Object.assign(audio, { currentTime: 15, duration: 30, readyState: 4 })
  reader.voice.value = 'female'
  await tick()
  const stale = audio.onloadedmetadata
  Object.assign(audio, { currentTime: 0, duration: NaN })
  reader.voice.value = 'male'
  await tick()
  stale()
  audio.duration = 30
  audio.onloadedmetadata()
  await tick()
  assert.equal(audio.currentTime, 15)
  assert.equal(audio.plays, 2)
  reader.voice.value = 'female'
  await tick()
  const late = audio.onloadedmetadata
  reader.stop()
  late()
  await tick()
  assert.equal(audio.plays, 2)
  assert.equal(reader.state.value, 'idle')
  app.dispose()
})
