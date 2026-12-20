<script setup lang="ts">
import { Download, Headphones } from 'lucide-vue-next'
import type { BiographyVoice } from '~/utils/biographySpeech'
import { cmsSpeechParts, sonaboCmsOrigin } from '~/utils/cmsSpeech'
import { fetchCmsSpeechPart, type CmsSpeechProvider } from '~/utils/cmsSpeechClient'

const props = defineProps<{ kind: string; title: string; data: Parameters<typeof cmsSpeechParts>[2] }>()
const preferSonabo = props.kind === 'BOOK' || props.kind === 'PERSON'
const provider = ref<CmsSpeechProvider>(preferSonabo ? 'sonabo' : 'avoice')
const voice = ref<BiographyVoice>('female')
const source = ref<'material' | 'custom'>('material')
const customText = ref('')
const pairingCode = useState('cms-sonabo-pairing-code', () => '')
const error = ref('')
const running = ref(false)
const completed = ref(0)
const total = ref(0)
const downloadUrl = ref('')
const fileName = ref('')
let controller: AbortController | undefined
let job: { parts: string[]; provider: CmsSpeechProvider; voice: BiographyVoice; output: Blob[] } | undefined
let disposed = false

const localAllowed = ref(false)
const checking = ref(true)
const remote = ref(false)
const avoice = ref(false)
const noProvider = computed(() => !remote.value && !localAllowed.value && !avoice.value)
onMounted(async () => {
  localAllowed.value = window.location.origin === sonaboCmsOrigin
  try {
    const status = await $fetch<{available:boolean;avoice:boolean}>('/api/admin/sonabo-status')
    remote.value = status.available
    avoice.value = props.kind !== 'PERSON' && status.avoice
  } catch {
    error.value = 'Չհաջողվեց ստուգել ձայնային ծառայությունները։'
  } finally {
    if (!preferSonabo && avoice.value) provider.value = 'avoice'
    else if (remote.value) provider.value = 'sonabo'
    else if (localAllowed.value) provider.value = 'sonabo-mac'
    else if (avoice.value) provider.value = 'avoice'
    checking.value = false
  }
})

function reset() {
  if (downloadUrl.value) URL.revokeObjectURL(downloadUrl.value)
  downloadUrl.value = ''
  job = undefined
  completed.value = 0
  total.value = 0
  error.value = ''
}

async function generate() {
  if (running.value || checking.value || noProvider.value) return
  error.value = ''
  if ((job?.provider || provider.value) === 'sonabo-mac' && !/^[a-f0-9]{32}$/i.test(pairingCode.value.trim())) {
    error.value = 'Պատճենիր Sonabo-ի միացման կոդը Terminal-ից։'
    return
  }
  if (!job) {
    const parts = cmsSpeechParts(props.kind, props.title, props.data, source.value === 'custom' ? customText.value : undefined)
    if (!parts.length) {
      error.value = 'Ավելացրու տեքստ, որը պետք է ընթերցվի։'
      return
    }
    job = { parts, provider: provider.value, voice: voice.value, output: [] }
    total.value = parts.length
    const title = props.title.trim().replace(/[^\p{L}\p{N} _-]+/gu, '').slice(0, 100) || 'ընթերցում'
    fileName.value = `${title} — ${voice.value === 'female' ? 'կանացի' : 'տղամարդու'}.mp3`
  }

  const current = job
  const request = new AbortController()
  controller = request
  running.value = true
  try {
    for (let index = current.output.length; index < current.parts.length; index++) {
      request.signal.throwIfAborted()
      const text = current.parts[index]!
      const audio = await fetchCmsSpeechPart(text, current.voice, current.provider, pairingCode.value, request.signal)
      current.output.push(audio)
      completed.value = current.output.length
    }
    if (!disposed) downloadUrl.value = URL.createObjectURL(new Blob(current.output, { type: 'audio/mpeg' }))
    job = undefined
  } catch (cause: unknown) {
    if (request.signal.aborted) return
    error.value = cause instanceof Error ? cause.message : 'Հատվածը չպատրաստվեց։ Փորձիր շարունակել։'
    if (!current.output.length) {
      job = undefined
      total.value = 0
    }
  } finally {
    running.value = false
    controller = undefined
  }
}

function stop() {
  controller?.abort()
}

onBeforeUnmount(() => {
  disposed = true
  stop()
  reset()
})
</script>

<template>
  <section class="speech-export" aria-labelledby="speech-export-heading">
    <h2 id="speech-export-heading"><Headphones :size="19" /> Ձայնային ընթերցում</h2>
    <p>Պատրաստիր ու ներբեռնիր նյութի MP3 ձայնագրությունը։</p>
    <div class="speech-options">
      <label>Տեքստ
        <select v-model="source" :disabled="total > 0">
          <option value="material">Ընթացիկ նյութը</option>
          <option value="custom">Ընտրված կամ առանձին տեքստ</option>
        </select>
      </label>
      <label>Ձայն
        <select v-model="voice" :disabled="total > 0">
          <option value="female">Կանացի</option>
          <option value="male">Տղամարդու</option>
        </select>
      </label>
      <label>Ծառայություն
        <select v-model="provider" :disabled="total > 0 || checking || noProvider">
          <option v-if="localAllowed" value="sonabo-mac">Sonabo՝ այս MacBook-ում</option>
          <option value="sonabo" :disabled="!remote">Հեռակա Sonabo{{ !checking && !remote ? ' · միացված չէ' : '' }}</option>
          <option v-if="kind !== 'PERSON'" value="avoice" :disabled="!avoice">AVoice{{ !checking && !avoice ? ' · միացված չէ' : '' }}</option>
        </select>
      </label>
    </div>
    <p v-if="!checking && noProvider" role="status">Նոր ձայնագրության համար նախ միացրու ձայնային ծառայությունը։</p>
    <label v-if="provider === 'sonabo-mac'">Միացման կոդ
      <input v-model="pairingCode" type="password" autocomplete="off" spellcheck="false" :disabled="running" />
      <small>Chrome-ով բացիր այս էջը, Terminal-ում գործարկիր <code>npm run sonabo:connect</code> և տեղադրիր երևացող կոդը։</small>
    </label>
    <label v-if="source === 'custom'">Ընթերցվող տեքստը
      <textarea v-model="customText" rows="5" maxlength="200000" :disabled="total > 0" />
    </label>
    <div v-if="total && !downloadUrl" class="speech-progress">
      <progress :value="completed" :max="total" aria-label="Ձայնագրության պատրաստման ընթացքը" />
      <small>{{ completed }} / {{ total }} հատված<span v-if="running"> · պատրաստվում է…</span><span v-else-if="!error"> · դադարեցված է</span></small>
    </div>
    <p v-if="error" class="speech-error" role="alert">{{ error }}</p>
    <div v-if="downloadUrl" class="speech-output">
      <audio :src="downloadUrl" controls preload="none" aria-label="Պատրաստի ձայնագրություն" />
    </div>
    <div class="speech-actions">
      <a v-if="downloadUrl" :href="downloadUrl" :download="fileName"><Download :size="16" /> Ներբեռնել MP3</a>
      <button v-else-if="!running" type="button" :disabled="checking || noProvider" @click="generate">{{ total ? 'Շարունակել' : 'Պատրաստել MP3' }}</button>
      <button v-if="running" type="button" class="speech-secondary" @click="stop">Դադարեցնել</button>
      <button v-else-if="total" type="button" class="speech-secondary" @click="reset">Սկսել նոր ձայնագրություն</button>
    </div>
  </section>
</template>

<style scoped>
.speech-export { display: grid; gap: 14px; padding: 22px; border: 1px solid #293f59; border-radius: 14px; background: #0b192b; }
h2 { display: flex; gap: 9px; align-items: center; font-size: 15px; font-weight: 750; color: #edf1fa; }
h2 svg { color: #e3c68f; }
p, small { color: #9fb2cc; font-size: 12px; }
.speech-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 145px), 1fr)); gap: 10px; }
label, .speech-progress, .speech-output { display: grid; gap: 6px; font-size: 12px; color: #dae5f4; }
select, textarea, input { width: 100%; min-height: 40px; padding: 8px; border: 1px solid #3a506c; border-radius: 8px; background: #101f34; color: inherit; }
progress, audio { width: 100%; }
progress { accent-color: #e5bd75; }
.speech-error { color: #edb1ab; }
.speech-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.speech-actions > * { display: inline-flex; align-items: center; gap: 6px; padding: 9px 12px; border: 1px solid #e4bd7d; border-radius: 8px; background: #e4bd7d; color: #172237; font-size: 12px; font-weight: 700; }
.speech-actions .speech-secondary { border-color: #3a506c; background: #122238; color: #c1cfe0; }
</style>
