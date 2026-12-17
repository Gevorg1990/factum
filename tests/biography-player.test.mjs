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
test('voice selection stops the previous file and the next play streams only the chosen voice', async () => {
  const male = 'https://example.public.blob.vercel-storage.com/factum/biography-audio/11111111-2222-3333-4444-555555555555.mp3'
  const female = male.replace('11111111','22222222')
  const app = setup('tumanyan', { male, female })
  await app.reader.play()
  assert.equal(app.audio.src, male)
  app.reader.voice.value = 'female'
  await tick()
  assert.equal(app.reader.state.value, 'idle')
  assert.equal(app.audio.plays, 1)
  await app.reader.play()
  assert.equal(app.audio.src, female)
  app.audio.error = { code: 2 }
  app.reader.playbackError()
  assert.equal(app.reader.state.value, 'idle')
  assert.ok(app.reader.error.value)
  assert.equal(app.statusRequests.length + app.requests.length, 0)
  app.dispose()
})
