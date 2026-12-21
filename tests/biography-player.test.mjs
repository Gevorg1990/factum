import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
const require = createRequire(import.meta.url), vue = require('vue'), ts = require('typescript')
const { parse, compileScript } = require('@vue/compiler-sfc')
const { descriptor } = parse(readFileSync(new URL('../components/BiographyReader.client.vue', import.meta.url), 'utf8'))
function compile(sfc, id, inlineTemplate = false) {
  const script = compileScript(sfc, { id, inlineTemplate })
  return ts.transpileModule(script.content, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
}
const code = compile(descriptor, 'biography-player-test')
const tick = () => new Promise(resolve => setImmediate(resolve))
function setup(personId = 'hambardzumyan', audioRecordings) {
  const mounted = [], unmounted = [], requests = [], statusRequests = []
  const exports = {}
  runInNewContext(code, {
    exports, ...vue, require: name => name === 'vue' ? vue : {},
    onMounted: fn => mounted.push(fn), onBeforeUnmount: fn => unmounted.push(fn),
    $fetch: async (...args) => { statusRequests.push(args); return { available: true, chunks: 3 } },
    fetch: async (...args) => { requests.push(args); throw Error("No synthesis for biographies") },
    URL, AbortController, Blob, DOMException,
  })
  const reader = exports.default.setup({ person: { id: personId, audioRecordings } }, { expose() {} })
  const audio = { plays: 0, async play() { this.plays++ }, pause() {}, load() {}, removeAttribute() {} }
  reader.player.value = audio
  mounted.forEach(fn => fn())
  return { reader, audio, requests, statusRequests, dispose: () => unmounted.forEach(fn => fn()) }
}
test('the reader names a single voice before playback and only offers a choice for two', async () => {
  function component(sfc, id) {
    const exports = {}
    runInNewContext(compile(sfc, id, true), { ...vue, exports, require })
    return exports.default
  }
  const reader = component(descriptor, 'biography-reader')
  const choice = component(parse(readFileSync(new URL('../components/VoiceChoice.vue', import.meta.url), 'utf8')).descriptor, 'voice-choice')
  function render(audioRecordings) {
    const app = vue.createSSRApp(reader, { person: { id: 'komitas', audioRecordings } })
    app.component('VoiceChoice', choice)
    return require('vue/server-renderer').renderToString(app)
  }
  for (const [voice, label] of [['male', 'Տղամարդու ձայն'], ['female', 'Կնոջ ձայն']]) {
    const html = await render({ [voice]: 'recording.mp3' })
    assert.ok(html.includes(label))
    assert.doesNotMatch(html, /type="radio"|recording\.mp3/)
  }
  const both = await render({ male: 'm.mp3', female: 'f.mp3' })
  assert.equal(both.match(/type="radio"/g)?.length, 2)
  assert.doesNotMatch(both, /voice-summary/)
  assert.doesNotMatch(await render({}), /<audio|voice-summary|type="radio"/)
})

test('no published recording means no playback and no speech provider requests', async () => {
  const app = setup('sevak-khanagyan')
  await tick()
  await app.reader.play()
  assert.equal(app.reader.voices.value.length, 0)
  assert.equal(app.reader.state.value, 'idle')
  assert.equal(app.audio.plays, 0)
  assert.equal(app.statusRequests.length + app.requests.length, 0)
  app.dispose()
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
  app.reader.stop()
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
