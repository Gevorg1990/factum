<script setup lang="ts">
import { Ear, Trash2, Upload } from 'lucide-vue-next'
import { bookRecordingMaxBytes, bookRecordingVoices, type BookRecordings } from '~/shared/bookRecordings'
import { uploadBookRecording } from '~/utils/cmsSpeechClient'
import type { BiographyVoice } from '~/utils/biographySpeech'

const props = defineProps<{ modelValue?: BookRecordings; chapter?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: BookRecordings] }>()
const pending = useState('cms-pending-uploads', () => 0)
const uploading = ref<BiographyVoice>()
const preview = ref<BiographyVoice>()
const percent = ref(0)
const error = ref('')
const status = ref('')
const labels = { male: 'Տղամարդու ձայն', female: 'Կանացի ձայն' }
const headingId = useId()

async function attach(event: Event, voice: BiographyVoice) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploading.value || props.disabled) return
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
    const url = await uploadBookRecording(file, value => { percent.value = value })
    if (preview.value === voice) preview.value = undefined
    emit('update:modelValue', { ...props.modelValue, [voice]: url })
    status.value = 'MP3-ը կցված է։ Հրապարակիր գիրքը՝ ձայնը ընթերցիչում միացնելու համար։'
  } catch {
    error.value = 'MP3-ը չվերբեռնվեց։ Ստուգիր կապը և աուդիոյի պահոցը, ապա փորձիր կրկին։'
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
  status.value = 'Կցված ձայնը կհեռացվի գրքի հաջորդ հրապարակումից հետո։'
}
</script>

<template>
  <section class="book-recording" :class="{ 'chapter-recordings': chapter }" :aria-labelledby="headingId">
    <h2 :id="headingId">{{ chapter ? 'Գլխի ձայնագրությունները' : 'Կցել ամբողջ գրքի MP3' }}</h2>
    <p v-if="!chapter">Ընտրիր ամբողջ գրքի պատրաստի ձայնագրությունը։ Ֆայլը վերբեռնվում է հանրային հղումով։</p>
    <div v-for="voice in bookRecordingVoices" :key="voice" class="recording-row">
      <strong>{{ labels[voice] }}</strong>
      <div class="recording-actions">
        <label class="recording-action upload">
          <Upload :size="15" aria-hidden="true" />
          {{ uploading === voice ? `Վերբեռնվում է՝ ${percent}%` : modelValue?.[voice] ? 'Փոխել MP3-ը' : 'Ընտրել MP3' }}
          <input class="sr-only" type="file" accept="audio/mpeg,.mp3" :disabled="!!uploading || disabled" :aria-label="`${labels[voice]} · ընտրել MP3`" @change="attach($event, voice)" />
        </label>
        <template v-if="modelValue?.[voice]">
          <button type="button" class="recording-action" :aria-expanded="preview === voice" @click="preview = preview === voice ? undefined : voice"><Ear :size="15" /> Լսել</button>
          <button type="button" class="recording-action remove" :disabled="!!uploading || disabled" :aria-label="`Հեռացնել ${labels[voice]}`" @click="detach(voice)"><Trash2 :size="15" /> Հեռացնել</button>
        </template>
      </div>
      <audio v-if="preview === voice && modelValue?.[voice]" :src="modelValue[voice]" :aria-label="labels[voice]" controls preload="none" />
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
