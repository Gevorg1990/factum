<script setup lang="ts">
import { Mic, Square } from 'lucide-vue-next'
import type { BiographyVoice } from '~/utils/biographySpeech'
import type { VoiceRecordings } from '~/shared/bookRecordings'
import { bookRecordingMaxBytes } from '~/shared/bookRecordings'
import { cmsSpeechParts, sonaboCmsOrigin } from '~/utils/cmsSpeech'
import { fetchCmsSpeechPart, uploadRecording } from '~/utils/cmsSpeechClient'

const props = defineProps<{
  title: string
  data: Parameters<typeof cmsSpeechParts>[2]
  recordings?: VoiceRecordings
  disabled?: boolean
}>()
const emit = defineEmits<{ ready: [voice: BiographyVoice, url: string] }>()
const pairingCode = useState('cms-sonabo-pairing-code', () => '')
const pending = useState('cms-pending-uploads', () => 0)
const provider = ref<'sonabo' | 'sonabo-mac'>('sonabo')
const voice = ref<BiographyVoice>('female')
const localAvailable = ref(false)
const remoteAvailable = ref<boolean>()
const checking = ref(true)
const running = ref(false)
const progress = ref('')
const error = ref('')
const completed = ref(0)
const canResume = ref(false)
const parts = computed(() => cmsSpeechParts('PERSON', props.title, props.data))
const unavailable = computed(() => provider.value === 'sonabo' && remoteAvailable.value === false)
let output: Blob[] = []
let bytes = 0
let active: AbortController | undefined

onMounted(async () => {
  localAvailable.value = window.location.origin === sonaboCmsOrigin
  try {
    remoteAvailable.value = (await $fetch<{ available: boolean }>('/api/admin/sonabo-status')).available
  } catch {
    // A failed status request should still allow an explicit attempt.
  } finally {
    if (!remoteAvailable.value && localAvailable.value) provider.value = 'sonabo-mac'
    checking.value = false
  }
})

function reset() {
  active?.abort()
  output = []
  bytes = 0
  completed.value = 0
  canResume.value = false
  progress.value = ''
  error.value = ''
}
// An edit must never result in a recording assembled from two biographies.
watch([parts, voice, provider, () => props.recordings?.[voice.value]], reset, { flush: 'sync' })
onBeforeUnmount(reset)

async function generate() {
  if (checking.value || running.value || pending.value || props.disabled || unavailable.value) return
  error.value = ''
  const chunks = parts.value
  if (!chunks.length) { error.value = 'Նախ լրացրու կենսագրության տեքստը։'; return }
  const selected = voice.value
  const service = provider.value
  if (service === 'sonabo-mac' && !/^[a-f0-9]{32}$/i.test(pairingCode.value.trim())) {
    error.value = 'Տեղադրիր Terminal-ում երևացող Sonabo-ի միացման կոդը։'
    return
  }

  const request = new AbortController()
  active = request
  pending.value++
  running.value = true
  canResume.value = false
  try {
    for (let i = output.length; i < chunks.length; i++) {
      progress.value = `Sonabo-ն պատրաստում է հատվածը՝ ${i + 1} / ${chunks.length}`
      const blob = await fetchCmsSpeechPart(chunks[i]!, selected, service, pairingCode.value, request.signal)
      request.signal.throwIfAborted()
      if (bytes + blob.size > bookRecordingMaxBytes) {
        output = []
        bytes = completed.value = 0
        throw new Error('Ձայնագրությունը գերազանցում է 400 ՄԲ-ը։ Կրճատիր ընթերցվող տեքստը։')
      }
      output.push(blob)
      bytes += blob.size
      completed.value = output.length
    }
    progress.value = 'Վերբեռնվում է MP3-ը…'
    const url = await uploadRecording('biography', new Blob(output, { type: 'audio/mpeg' }), percent => {
      if (!request.signal.aborted) progress.value = `Վերբեռնվում է MP3-ը՝ ${percent}%`
    }, request.signal)
    request.signal.throwIfAborted()
    active = undefined
    reset()
    emit('ready', selected, url)
  } catch (cause) {
    progress.value = ''
    canResume.value = output.length > 0
    if (!request.signal.aborted) {
      error.value = output.length === chunks.length ? 'Ձայնն արդեն պատրաստ է։ Փորձիր կրկին վերբեռնել։'
        : cause instanceof Error ? cause.message : 'Չհաջողվեց պատրաստել ձայնագրությունը։'
    }
  } finally {
    active = undefined
    pending.value--
    running.value = false
  }
}
function stop() { active?.abort() }
</script>

<template>
  <div class="biography-sonabo">
    <h3><Mic :size="16" aria-hidden="true" /> Պատրաստել Sonabo-ով</h3>
    <p>Կընթերցվի միայն կենսագրության տեքստը՝ առանց վերնագրերի ու տարեթվերի առանձին ցանկի։ Պատրաստի MP3-ն ինքնաշխատ կկցվի ներքևում՝ ընտրված ձայնի տեղում։</p>
    <div class="sonabo-options">
      <label>Ձայն
        <select v-model="voice" :disabled="running || disabled">
          <option value="female">Կանացի</option>
          <option value="male">Տղամարդու</option>
        </select>
      </label>
      <label>Ծառայություն
        <select v-model="provider" :disabled="running || disabled || checking">
          <option value="sonabo" :disabled="remoteAvailable === false">Հեռակա Sonabo{{ remoteAvailable === false ? ' · միացված չէ' : '' }}</option>
          <option v-if="localAvailable" value="sonabo-mac">Sonabo՝ այս MacBook-ում</option>
        </select>
      </label>
    </div>
    <label v-if="provider === 'sonabo-mac'">Միացման կոդ
      <input v-model="pairingCode" type="password" autocomplete="off" spellcheck="false" :disabled="running || disabled" />
      <small>Բացիր CMS-ը Chrome-ում։ Նախագծի պանակում գործարկիր <code>npm run sonabo:connect</code>, տեղադրիր Terminal-ի կոդը և պատուհանը բաց պահիր։</small>
    </label>
    <p v-if="unavailable && !checking" role="status">Հեռակա Sonabo-ն միացված չէ։ Տեղային կապի համար բացիր <a :href="sonaboCmsOrigin + '/admin'" target="_blank" rel="noopener">հիմնական CMS-ը</a>։</p>
    <p v-if="recordings?.[voice]">Այս ձայնն արդեն կցված է։ Նորը հաջողությամբ պատրաստվելուց հետո այն կփոխարինվի խմբագրվող տարբերակում։</p>
    <progress v-if="running || canResume" :max="parts.length || 1" :value="completed" aria-label="Պատրաստված հատվածներ" />
    <p v-if="progress" role="status">{{ progress }}</p>
    <p v-if="error" role="alert" class="sonabo-error">{{ error }}</p>
    <div class="sonabo-actions">
      <button v-if="running" type="button" @click="stop"><Square :size="14" /> Դադարեցնել</button>
      <button v-else type="button" class="generate" :disabled="checking || unavailable || disabled || pending > 0" @click="generate">
        {{ canResume ? (completed === parts.length ? 'Կրկին վերբեռնել MP3-ը' : 'Շարունակել պատրաստումը') : 'Պատրաստել և կցել MP3' }}
      </button>
      <button v-if="canResume" type="button" @click="reset">Սկսել նորից</button>
    </div>
  </div>
</template>

<style scoped>
.biography-sonabo, label { display: grid; gap: 8px; min-width: 0; }
.biography-sonabo { padding: 14px; border-radius: 10px; background: #102238; color: #e5edf7; font-size: 13px; }
h3, .sonabo-actions, button { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
h3 { font-weight: 700; }
.sonabo-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 10px; }
input, select, button { min-width: 0; min-height: 40px; padding: 8px; color: inherit; background: #0b192b; border: 1px solid #415774; border-radius: 8px; }
button.generate { background: #ebc78a; color: #122038; font-weight: 700; }
button:disabled { opacity: .65; }
progress, input, select { width: 100%; accent-color: #ebc78a; }
p, small { color: #b4c5da; line-height: 1.6; font-size: 12px; overflow-wrap: anywhere; }
.sonabo-error { color: #fcc1b9; }
a, code { color: #f6d498; }
</style>
