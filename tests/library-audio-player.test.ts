import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { compileScript, parse } from '@vue/compiler-sfc'
import ts from 'typescript'
import * as vue from 'vue'
import * as audioUtils from '../utils/library/audio'
import type { BookAudioChapter } from '../shared/bookRecordings'

const require = createRequire(import.meta.url)
const { descriptor } = parse(readFileSync(new URL('../components/library/BookAudioPlayer.client.vue', import.meta.url), 'utf8'))
const script = compileScript(descriptor, { id: 'book-audio-player-test' })
const code = ts.transpileModule(script.content, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

const storageKey = 'factum-library-audio:hansel-gretel'
const tick = () => new Promise(resolve => setImmediate(resolve))
const femaleRecording = 'https://example.public.blob.vercel-storage.com/factum/book-audio/11111111-1111-1111-1111-111111111111.mp3'
const maleRecording = 'https://example.public.blob.vercel-storage.com/factum/book-audio/22222222-2222-2222-2222-222222222222.mp3'

function setup(duration = 40, recordings?: { male?: string; female?: string }, audioChapters?: BookAudioChapter[], chapterPosition?: object, poemTitle?: string) {
  const storage = new Map([[storageKey, JSON.stringify({ part: 2, seconds: 0, elapsed: 90, voice: 'male', updatedAt: 1 })]])
  if (chapterPosition) storage.set(`${storageKey}:chapters`, JSON.stringify(chapterPosition))
  const mounted: (() => void)[] = [], unmounted: (() => void)[] = []
  const loadedAudio: AudioMock[] = [], events: unknown[][] = []
  const exports: Record<string, any> = {}
  class AudioMock {
    currentTime = 0
    duration = duration
    readyState = 1
    src = ''
    muted = false
    seeking = false
    seekable = { length: 0 }
    constructor() { loadedAudio.push(this) }
    async play() {}
    pause() {}
    load() {}
    removeAttribute() { this.src = '' }
  }
  runInNewContext(code, {
    exports, ...vue,
    require: (name: string) => name === '~/utils/library/audio' ? audioUtils : require(name),
    Audio: AudioMock, AbortController, DOMException, URL, URLSearchParams,
    $fetch: async () => ({ available: true, streaming: !recordings && !audioChapters, chunks: 4, estimatedSeconds: 180, recordings, audioChapters }),
    localStorage: { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) },
    window: { addEventListener() {}, removeEventListener() {} },
    onMounted: (fn: () => void) => mounted.push(fn),
    onBeforeUnmount: (fn: () => void) => unmounted.push(fn),
  })
  const player = exports.default.setup({ bookId: 'hansel-gretel', poemTitle }, { expose() {}, emit: (...args: unknown[]) => events.push(args) })
  mounted.forEach(fn => fn())
  const positionKey = audioChapters ? `${storageKey}:chapters` : recordings ? `${storageKey}:recording` : storageKey
  return { player, events, loadedAudio, saved: () => JSON.parse(storage.get(positionKey)!), dispose: () => unmounted.forEach(fn => fn()) }
}

test('switching to the female voice keeps the book part and resumes at the current time', async () => {
  const { player, saved, dispose } = setup()
  await tick()
  await player.play()
  player.player.value.currentTime = 12.5

  player.changeVoice('female')
  await tick()

  assert.equal(player.state.value, 'reading')
  assert.match(player.player.value.src, /part=2&voice=female$/)
  assert.equal(player.player.value.currentTime, 12.5)
  assert.equal(saved().seconds, 12.5)
  assert.equal(saved().elapsed, 102.5)
  assert.equal(saved().voice, 'female')
  dispose()
})

test('a voice change while paused keeps the position and waits for Continue', async () => {
  const { player, saved, dispose } = setup()
  await tick()
  await player.play()
  player.player.value.currentTime = 7.25
  player.pause()

  player.changeVoice('female')

  assert.equal(player.state.value, 'paused')
  assert.equal(player.player.value, undefined)
  assert.equal(saved().seconds, 7.25)
  await player.play()
  assert.match(player.player.value.src, /part=2&voice=female$/)
  assert.equal(player.player.value.currentTime, 7.25)
  dispose()
})

test('a stream with no seekable range stays muted until it reaches the saved position', async () => {
  const { player, dispose } = setup(Infinity)
  await tick()
  await player.play()
  player.player.value.currentTime = 9
  player.changeVoice('female')
  await tick()

  const audio = player.player.value
  audio.currentTime = 3
  audio.ontimeupdate()
  assert.equal(audio.muted, true)
  assert.equal(player.seconds.value, 9)
  audio.currentTime = 9
  audio.ontimeupdate()
  assert.equal(audio.muted, false)
  assert.equal(player.elapsed.value, 99)
  dispose()
})

test('a stored book uses the available recording without preloading or requesting live audio', async () => {
  const { player, events, loadedAudio, saved, dispose } = setup(180, { female: femaleRecording })
  await tick()
  assert.equal(player.voice.value, 'female')
  assert.equal(loadedAudio.length, 0)
  player.changeVoice('male')
  assert.equal(player.voice.value, 'female')
  await player.play()
  assert.equal(loadedAudio.length, 1)
  assert.equal(player.player.value.src, femaleRecording)
  assert.equal(player.player.value.currentTime, 90)
  player.locate()
  assert.deepEqual(events[0], ['locate', 0, 0.5, true])
  player.player.value.onended()
  assert.equal(player.state.value, 'finished')
  assert.equal(saved().elapsed, 180)
  dispose()
})

test('switching between stored recordings preserves elapsed listening time', async () => {
  const { player, dispose } = setup(180, { male: maleRecording, female: femaleRecording })
  await tick()
  await player.play()
  player.player.value.currentTime = 100
  player.changeVoice('female')
  await tick()
  assert.equal(player.player.value.src, femaleRecording)
  assert.equal(player.player.value.currentTime, 100)
  dispose()
})

const chapters: BookAudioChapter[] = [
  { id: 'first', title: 'Գլուխ առաջին', recordings: { male: maleRecording } },
  { id: 'second', title: 'Գլուխ երկրորդ', recordings: { female: femaleRecording } },
]

test('only voices recorded for the selected poem are offered, ignoring the live speech service', async () => {
  const { player, loadedAudio, dispose } = setup(40, { male: maleRecording }, chapters, undefined, '2. ԳԼՈՒԽ ԵՐԿՐՈՐԴ...')
  await tick()
  assert.deepEqual([...player.recordingVoices.value], ['female'])
  assert.equal(player.activeVoice.value, 'female')
  assert.equal(player.audioChapters.value.length, 1)
  assert.equal(loadedAudio.length, 0)
  await player.play()
  assert.equal(player.player.value.src, femaleRecording)
  dispose()
  const missing = setup(40, undefined, chapters, undefined, 'Առանց ձայնագրության')
  await tick()
  assert.equal(missing.player.available.value, false)
  assert.equal(missing.player.recordingVoices.value.length, 0)
  await missing.player.play()
  assert.equal(missing.loadedAudio.length, 0)
  missing.dispose()
})

test('chapter recordings take priority, load individually and play in order', async () => {
  const { player, loadedAudio, saved, dispose } = setup(40, { male: femaleRecording }, chapters)
  await tick()
  assert.equal(loadedAudio.length, 0)
  await player.play()
  assert.equal(loadedAudio.length, 1)
  assert.equal(player.player.value.src, maleRecording)
  assert.deepEqual([...player.recordingVoices.value], ['male'])
  player.player.value.onended()
  await tick()
  assert.equal(loadedAudio.length, 2)
  assert.equal(player.player.value.src, femaleRecording)
  assert.equal(player.activeVoice.value, 'female')
  assert.equal(saved().chapterId, 'second')
  assert.deepEqual([...player.recordingVoices.value], ['female'])
  player.player.value.onended()
  assert.equal(player.state.value, 'finished')
  dispose()
})

test('chapter position uses its stable ID and choosing a chapter starts it from the beginning', async () => {
  const { player, loadedAudio, saved, dispose } = setup(40, undefined, [...chapters].reverse(), {
    part: 0, chapterId: 'first', seconds: 7, elapsed: 7, voice: 'male', updatedAt: 1,
  })
  await tick()
  assert.equal(player.part.value, 1)
  await player.play()
  assert.equal(player.player.value.src, maleRecording)
  assert.equal(player.player.value.currentTime, 7)
  player.pause()
  player.changeChapter({ target: { value: 'second' } })
  assert.equal(player.state.value, 'paused')
  assert.equal(loadedAudio.length, 1)
  assert.equal(saved().chapterId, 'second')
  await player.play()
  assert.equal(player.player.value.src, femaleRecording)
  assert.equal(player.player.value.currentTime, 0)
  dispose()
})
