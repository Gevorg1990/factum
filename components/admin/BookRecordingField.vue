<script setup lang="ts">
import { Ear, Trash2, Upload } from 'lucide-vue-next'
import { bookRecordingMaxBytes, bookRecordingVoices, type VoiceRecordings } from '~/shared/bookRecordings'
import type { cmsSpeechParts } from '~/utils/cmsSpeech'
import { uploadRecording } from '~/utils/cmsSpeechClient'
import type { BiographyVoice } from '~/utils/biographySpeech'

const props = defineProps<{ modelValue?: VoiceRecordings; biography?: { title: string; data: Parameters<typeof cmsSpeechParts>[2] }; chapter?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: VoiceRecordings] }>()
const pending = useState('cms-pending-uploads', () => 0)
const uploading = ref<BiographyVoice>()
const preview = ref<BiographyVoice>()
const percent = ref(0)
const error = ref('')
const status = ref('')
const labels = { male: 'Տղամարդու ձայն', female: 'Կանացի ձայն' }
const headingId = useId()
const heading = computed(() => props.biography ? 'Կցել կենսագրության MP3' : props.chapter ? 'Գլխի ձայնագրությունները' : 'Կցել ամբողջ գրքի MP3')
const controller = new AbortController()
onBeforeUnmount(() => controller.abort())

const busy = computed(() => !!uploading.value || props.disabled || (!!props.biography && pending.value > 0))

function attachGenerated(voice: BiographyVoice, url: string) {
  emit('update:modelValue', { ...props.modelValue, [voice]: url })
  error.value = ''
  preview.value = voice
  status.value = 'Sonabo-ի ձայնագրությունը կցված է։ Լսիր այն և հրապարակիր կենսագրությունը։'
}

async function attach(event: Event, voice: BiographyVoice) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || busy.value) return
  error.value = ''
  status.value = ''
  if (!/\.mp3$/i.test(file.name) || !file.size || file.size > bookRecordingMaxBytes) {
    error.value = 'Ընտրիր մինչև 400 ՄԲ չափով MP3 ֆայլ։'
    return
  }

  uploading.value = voice
  pending.value++
  percent.value = 0
  try {
    const url = await uploadRecording(props.biography ? 'biography' : 'book', file, value => { percent.value = value }, controller.signal)
    if (controller.signal.aborted) return
    if (preview.value === voice) preview.value = undefined
    emit('update:modelValue', { ...props.modelValue, [voice]: url })
    status.value = props.biography
      ? 'MP3-ը կցված է։ Հրապարակիր կենսագրությունը, որ ձայնագրությունը հասանելի դառնա կայքում։'
      : 'MP3-ը կցված է։ Հրապարակիր գիրքը՝ ձայնը ընթերցիչում միացնելու համար։'
  } catch (cause) {
    const code = (cause as { status?: number })?.status
    if (code === 413) error.value = 'Սերվերը մերժեց MP3-ի չափը։ Թարմացրու էջը և կրկին ընտրիր ֆայլը։'
    else if (code === 422) error.value = 'Ֆայլը վավեր MP3 չէ։ Ընտրիր աշխատող MP3 ֆայլ։'
    else if (code === 401) error.value = 'Կրկին մուտք գործիր և ընտրիր MP3 ֆայլը։'
    else error.value = 'MP3-ը չվերբեռնվեց։ Ստուգիր կապը և աուդիոյի պահոցը, ապա փորձիր կրկին։'
  } finally {
    uploading.value = undefined
    pending.value = Math.max(0, pending.value - 1)
  }
}

function detach(voice: BiographyVoice) {
  if (preview.value === voice) preview.value = undefined
  const next = { ...props.modelValue }
  delete next[voice]
  emit('update:modelValue', next)
  error.value = ''
  status.value = 'Ձայնագրությունը կհեռացվի էջից հաջորդ հրապարակումից հետո։'
}
</script>

<template>
  <section class="book-recording" :class="{ 'chapter-recordings': chapter }" :aria-labelledby="headingId">
    <h2 :id="headingId">{{ heading }}</h2>
    <p v-if="biography">Կցիր մեկ կամ երկու ձայնագրություն՝ յուրաքանչյուրն առավելագույնը 400 ՄԲ։ Ֆայլը պահվում է հանրային հղումով։ Հրապարակելուց հետո «Լսել կենսագրությունը» բաժնում կհնչեն կցված ձայները։</p>
    <p v-else-if="!chapter">Ընտրիր ամբողջ գրքի պատրաստի ձայնագրությունը։ Ֆայլը վերբեռնվում է հանրային հղումով։</p>
    <LazyAdminBiographySonabo v-if="biography" :title="biography.title" :data="biography.data"
      :recordings="modelValue" :disabled="disabled || !!uploading" @ready="attachGenerated" />
    <div v-for="voice in bookRecordingVoices" :key="voice" class="recording-row">
      <strong>{{ labels[voice] }}</strong>
      <div class="recording-actions">
        <label class="recording-action upload">
          <Upload :size="15" aria-hidden="true" />
          {{ uploading === voice ? `Վերբեռնվում է՝ ${percent}%` : modelValue?.[voice] ? 'Փոխել MP3-ը' : 'Ընտրել MP3' }}
          <input class="sr-only" type="file" accept="audio/mpeg,.mp3" :disabled="busy" :aria-label="`${labels[voice]} · ընտրել MP3`" @change="attach($event, voice)" />
        </label>
        <template v-if="modelValue?.[voice]">
          <button type="button" class="recording-action" :aria-expanded="preview === voice" @click="preview = preview === voice ? undefined : voice"><Ear :size="15" /> Լսել</button>
          <button type="button" class="recording-action remove" :disabled="busy" :aria-label="`Հեռացնել ${labels[voice]}`" @click="detach(voice)"><Trash2 :size="15" /> Հեռացնել</button>
        </template>
      </div>
      <audio v-if="preview === voice && modelValue?.[voice]" :key="modelValue[voice]" :src="modelValue[voice]" :aria-label="labels[voice]" controls preload="none" />
    </div>
    <p v-if="status" class="success" role="status">{{ status }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped>
.book-recording { display: grid; gap: 12px; padding: 20px; border: 1px solid #293f59; border-radius: 14px; background: #0b192b; }
.chapter-recordings { padding: 0; border: 0; background: none; }
h2 { font-size: 15px; font-weight: 750; color: #edf1fa; }
p { color: #9fb2cc; font-size: 12px; }
.recording-row { display: grid; gap: 8px; padding: 12px; border: 1px solid #304661; border-radius: 8px; font-size: 12px; color: #dae5f4; }
.recording-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.recording-action { display: inline-flex; align-items: center; gap: 7px; padding: 8px 10px; border: 1px solid #3a506c; border-radius: 8px; }
.upload { cursor: pointer; color: #ebc78a; }
.upload:focus-within { outline: 2px solid #ebc78a; outline-offset: 2px; }
.upload:has(input:disabled) { opacity: .6; cursor: wait; }
.remove,.error { color: #edb1ab; }
.success { color: #a6dbbe; }
audio { width: 100%; }
</style>
