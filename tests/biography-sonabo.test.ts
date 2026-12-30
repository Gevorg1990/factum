import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { compileScript, parse } from '@vue/compiler-sfc'
import ts from 'typescript'
import * as vue from 'vue'
import { biography as sevak } from '../data/biographies/Sevak_Khanagyan_Biography'
import { biographyChunks } from '../utils/biographySpeech'
import * as cmsSpeech from '../utils/cmsSpeech'
import * as recordings from '../shared/bookRecordings'

const { descriptor } = parse(readFileSync(new URL('../components/admin/BiographySonabo.vue', import.meta.url), 'utf8'))
const script = compileScript(descriptor, { id: 'bio-sonabo-test' })
const code = ts.transpileModule(script.content, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText

async function setup(remote = true) {
  const props = vue.reactive({ title: 'Գրող', data: { bio: 'Գրողի կյանքը։ '.repeat(80), timeline: [{ date: '1900', text: 'Տարեթիվ։' }] } })
  const mounted: (() => Promise<void>)[] = []
  const exports: Record<string, any> = {}
  const calls: string[][] = [], events: string[][] = []
  const client = {
    async fetchCmsSpeechPart(text: string, voice: string, provider: string) {
      calls.push([text, voice, provider])
      return new Blob([text])
    },
    async uploadRecording(kind: string, audio: Blob) {
      assert.equal(kind, 'biography')
      assert.equal(audio.type, 'audio/mpeg')
      assert.equal(await audio.text(), cmsSpeech.cmsSpeechParts('PERSON', props.title, props.data).join(''))
      return 'recorded'
    },
  }
  const modules: Record<string, unknown> = {
    vue, '~/utils/cmsSpeech': cmsSpeech, '~/utils/cmsSpeechClient': client, '~/shared/bookRecordings': recordings,
  }
  runInNewContext(code, {
    exports, ...vue, Blob, AbortController, Error,
    require: (name: string) => modules[name] || {},
    onMounted: (fn: () => Promise<void>) => mounted.push(fn), onBeforeUnmount() {},
    window: { location: { origin: cmsSpeech.sonaboCmsOrigin } },
    useState: (_: string, init: () => unknown) => vue.ref(init()),
    $fetch: async () => ({ available: remote }),
  })
  const field = exports.default.setup(props, { expose() {}, emit: (...args: string[]) => events.push(args) })
  await Promise.all(mounted.map(fn => fn()))
  return { props, field, client, calls, events }
}

test('Sonabo renders the current profile in order and resumes after a failed segment', async () => {
  const { field, client, calls, events } = await setup()
  const fetch = client.fetchCmsSpeechPart
  client.fetchCmsSpeechPart = async (...args) => {
    if (calls.length === 1) throw new Error('busy')
    return fetch(...args)
  }
  await field.generate()
  assert.equal(events.length, 0)
  assert.equal(field.pending.value, 0)
  assert.equal(field.canResume.value, true)
  client.fetchCmsSpeechPart = fetch
  await field.generate()
  assert.equal(calls.length, field.parts.value.length)
  assert.ok(calls.every(([, voice, provider]) => voice === 'female' && provider === 'sonabo'))
  assert.equal(calls.map(([text]) => text).join(' ').replace(/\s+/gu, ' '), 'Գրողի կյանքը։ '.repeat(80).trim())
  assert.deepEqual(events, [['ready', 'female', 'recorded']])
})

test('local Sonabo needs pairing and changing the biography cancels the old audio', async () => {
  const { field, client, props, calls, events } = await setup(false)
  assert.equal(field.provider.value, 'sonabo-mac')
  await field.generate()
  assert.equal(calls.length, 0)
  field.pairingCode.value = 'a'.repeat(32)
  field.voice.value = 'male'
  const stale = field.generate()
  props.data.bio = 'Լրիվ նոր կենսագրություն։'
  await stale
  assert.equal(events.length, 0)
  assert.equal(field.pending.value, 0)
  const upload = client.uploadRecording
  client.uploadRecording = async () => { throw new Error('offline') }
  await field.generate()
  assert.equal(field.canResume.value, true)
  const previous = calls.length
  assert.equal(events.length, 0)
  client.uploadRecording = upload
  await field.generate()
  assert.equal(calls.length, previous)
  assert.deepEqual(events, [['ready', 'male', 'recorded']])
})

test('the reader and Sonabo introduce Sevak Khanagyan only once without changing his first sentence', () => {
  const reader = biographyChunks(sevak)[0]!
  const studio = cmsSpeech.cmsSpeechParts('PERSON', sevak.name, sevak)[0]!
  for (const introduction of [reader, studio]) {
    assert.ok(introduction.startsWith('Սևակ Խանաղյանը մի քանի երկրի'))
    assert.equal(introduction.split(sevak.name).length, 2)
    assert.equal(introduction, sevak.bio.split('։')[0] + '։')
  }
})

test('person queue saves in order, preserves the other voice and leaves failures selected', async () => {
  const { descriptor } = parse(readFileSync(new URL('../components/admin/BiographyQueue.vue', import.meta.url), 'utf8'))
  const script = compileScript(descriptor, { id: 'queue-test' })
  const source = ts.transpileModule(script.content, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const selected = new Map(['published','existing','failed','draft'].map(id => [id, id]))
  const events: string[] = []
  const modules: Record<string, unknown> = {
    vue: { ...vue, useModel: () => vue.ref(false) },
    '~/utils/cmsSpeech': cmsSpeech, '~/shared/bookRecordings': recordings,
    '~/utils/cmsSpeechClient': {
      async checkSonaboConnection() {},
      async fetchCmsSpeechPart() { events.push('generate'); return new Blob(['sound']) },
      async uploadRecording() { return 'new.mp3' },
    },
  }
  const exports: any = {}
  runInNewContext(source, {
    exports, ...vue, Blob, AbortController, Error, onBeforeUnmount() {},
    require: (name: string) => modules[name], useState: () => vue.ref('test'),
    async $fetch(_: string, { query: { id }, body }: any) {
      if (body) {
        events.push([id, body.version, body.action, body.data.audioRecordings.female, body.data.audioRecordings.male].join('/'))
        if (id === 'failed') throw new Error('conflict')
        return
      }
      events.push(id)
      return { kind: 'PERSON', version: 7, status: id === 'draft' ? 'DRAFT' : 'PUBLISHED', title: id,
        data: { bio: 'Գրողի կյանքը։', audioRecordings: { female: 'old.mp3', male: id === 'existing' ? 'attached.mp3' : undefined } } }
    },
  })
  const queue = exports.default.setup({ selected }, {
    expose() {}, emit(event: string, id: string) { if (event === 'remove') selected.delete(id) },
  })
  await queue.start()
  assert.deepEqual(events, [
    'published','generate','published/7/publish/old.mp3/new.mp3','existing',
    'failed','generate','failed/7/publish/old.mp3/new.mp3',
    'draft','generate','draft/7/save/old.mp3/new.mp3',
  ])
  assert.deepEqual([...selected.keys()], ['failed'])
})
