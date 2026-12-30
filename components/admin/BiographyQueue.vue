<script setup lang="ts">
import { bookRecordingMaxBytes, type VoiceRecordings } from '~/shared/bookRecordings'
import type { BiographyVoice } from '~/utils/biographySpeech'
import { cmsSpeechParts } from '~/utils/cmsSpeech'
import { checkSonaboConnection, fetchCmsSpeechPart, uploadRecording } from '~/utils/cmsSpeechClient'

type PersonRecord = {
  kind: string
  status: string
  key: string
  version: number
  title: string
  summary: string | null
  body: string | null
  authorId: string | null
  categoryId: string | null
  data: Parameters<typeof cmsSpeechParts>[2] & { audioRecordings?: VoiceRecordings }
}
const props = defineProps<{ selected: Map<string, string> }>()
const emit = defineEmits<{ remove: [id: string]; clear: []; saved: [id: string]; refresh: [] }>()
const running = defineModel<boolean>('running', { required: true })
const code = useState('cms-sonabo-pairing-code', () => '')
const voice = ref<BiographyVoice>('male')
const results = reactive(new Map<string, string>())
const current = ref('')
const message = ref('')
let controller: AbortController | undefined
let disposed = false

onBeforeUnmount(() => {
  disposed = true
  controller?.abort()
})

async function record(id: string, selectedVoice: BiographyVoice, signal: AbortSignal) {
  const row = await $fetch<PersonRecord>('/api/admin/content', { query: { id }, signal })
  if (row.kind !== 'PERSON' || !['PUBLISHED', 'DRAFT'].includes(row.status)) return 'Բաց թողնվեց՝ անհասանելի է'
  if (row.data.audioRecordings?.[selectedVoice]) return 'Այս ձայնն արդեն կցված է'
  const parts = cmsSpeechParts('PERSON', row.title, row.data)
  if (!parts.length) return 'Կենսագրության տեքստ չկա'

  const audio: Blob[] = []
  let bytes = 0
  for (const text of parts) {
    signal.throwIfAborted()
    current.value = `${row.title} · հատված ${audio.length + 1} / ${parts.length}`
    const part = await fetchCmsSpeechPart(text, selectedVoice, 'sonabo-mac', code.value, signal)
    bytes += part.size
    if (bytes > bookRecordingMaxBytes) throw new Error('MP3-ը գերազանցում է 400 ՄԲ-ը։')
    audio.push(part)
  }
  const url = await uploadRecording('biography', new Blob(audio, { type: 'audio/mpeg' }), percent => {
    current.value = `${row.title} · վերբեռնում՝ ${percent}%`
  }, signal)
  signal.throwIfAborted()
  current.value = row.title + ' · պահպանում…'
  const { kind, key, version, title, categoryId, authorId } = row
  // Finish an in-flight save even if the user stops the rest of the queue.
  await $fetch('/api/admin/content', {
    method: 'PUT', query: { id }, retry: 0,
    body: {
      kind, key, version, title, categoryId, authorId,
      summary: row.summary ?? '', body: row.body ?? '',
      action: row.status === 'PUBLISHED' ? 'publish' : 'save',
      data: { ...row.data, audioRecordings: { ...row.data.audioRecordings, [selectedVoice]: url } },
    },
  })
  emit('saved', id)
  return row.status === 'PUBLISHED' ? 'Կցված և հրապարակված է' : 'Կցված է սևագրին'
}

function stop() { controller?.abort() }

async function start() {
  if (controller || running.value || !props.selected.size) return
  const jobs = Array.from(props.selected)
  const selectedVoice = voice.value
  controller = new AbortController()
  const { signal } = controller
  running.value = true
  results.clear()
  message.value = ''
  current.value = 'Ստուգում ենք Sonabo-ի կապը…'
  try {
    await checkSonaboConnection(code.value, signal)
    for (const [id, name] of jobs) {
      if (signal.aborted) break
      current.value = name + ' · բեռնվում է…'
      try {
        const result = await record(id, selectedVoice, signal)
        results.set(id, name + ' — ' + result)
        emit('remove', id)
      } catch (error) {
        if (signal.aborted) break
        const reason = (error as {status?:number}).status === 409
          ? 'Կենսագրությունը փոխվել է։ Կրկին փորձիր։'
          : error instanceof Error ? error.message : 'Չհաջողվեց կցել ձայնը։'
        results.set(id, name + ' — ' + reason)
      }
    }
    message.value = signal.aborted ? 'Հերթը կանգնեցված է։' : 'Հերթն ավարտվել է։'
  } catch (error) {
    message.value = signal.aborted ? 'Հերթը կանգնեցված է։' : error instanceof Error ? error.message : 'Ստուգիր կապը։'
  } finally {
    current.value = ''
    controller = undefined
    running.value = false
    if (!disposed && results.size) emit('refresh')
  }
}
</script>

<template>
  <section class="queue">
    <h2>Sonabo · Կենսագրությունների MP3 հերթ</h2>
    <p>Նշիր անունները ցանկում։ Կարող ես որոնել և անցնել հաջորդ էջ։ Բաց պահիր այս էջն ու Sonabo-ն, իսկ MacBook-ը՝ արթուն։</p>
    <LazyAdminSonaboConnection v-model="code" :disabled="running" />
    <div class="actions">
      <select v-model="voice" :disabled="running" aria-label="Ընթերցողի ձայն">
        <option value="male">Տղամարդու ձայն</option>
        <option value="female">Կանացի ձայն</option>
      </select>
      <button v-if="running" @click="stop">Կանգնեցնել հերթը</button>
      <button v-else :disabled="!selected.size || !code.trim()" @click="start">Պատրաստել և կցել ({{ selected.size }})</button>
      <button v-if="selected.size && !running" @click="emit('clear')">Մաքրել ընտրությունը</button>
    </div>
    <p>Հրապարակված էջերում ձայնը հասանելի կդառնա անմիջապես։ Սևագրերը կմնան սևագիր։ Արդեն կցված ձայնը բաց կթողնվի։</p>
    <div v-if="selected.size" class="entries">
      <button v-for="[id,name] in selected" :key="id" :disabled="running" @click="emit('remove', id)">{{ name }} {{ running ? '' : '×' }}</button>
    </div>
    <strong role="status">{{ current || message }}</strong>
    <ul v-if="results.size" class="entries"><li v-for="[id,result] in results" :key="id">{{ result }}</li></ul>
  </section>
</template>

<style scoped>
.queue { display:grid; gap:12px; padding:18px; margin-bottom:18px; background:#102139; border:1px solid #34516f; border-radius:12px; font-size:13px; color:#cedced; }
h2,strong { color:#ebc889; }
p { line-height:1.7; color:#aec1d6; }
.actions,.entries { display:flex; flex-wrap:wrap; gap:8px; }
.entries { max-height:160px; overflow:auto; }
select,button { padding:9px 12px; border:1px solid #426288; border-radius:8px; background:#0c1a2e; color:inherit; }
button { color:#f3d69d; }
li { flex-basis:100%; overflow-wrap:anywhere; }
</style>
