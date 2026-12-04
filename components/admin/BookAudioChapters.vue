<script setup lang="ts">
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-vue-next'
import { bookAudioChapterLimit, bookAudioChapterTitleLimit, bookRecordingMaxBytes, bookRecordingVoices, type BookAudioChapter } from '~/shared/bookRecordings'
import { bookChapterSpeechText, cmsSpeechParts, sonaboCmsOrigin } from '~/utils/cmsSpeech'
import { fetchCmsSpeechPart, uploadBookRecording } from '~/utils/cmsSpeechClient'
import { bookSpeechText } from '~/utils/library/audio'
import type { BiographyVoice } from '~/utils/biographySpeech'

const props = defineProps<{ bookText?: string }>()
const chapters = defineModel<BookAudioChapter[]>()
const pending = useState('cms-pending-uploads', () => 0)
const pairingCode = useState('cms-sonabo-pairing-code', () => '')
const openId = ref<string>()
const headingId = useId()
const voiceLabels = { male: 'Տղամարդու', female: 'Կանացի' }
const provider = ref<'sonabo' | 'sonabo-mac'>('sonabo')
const localAvailable = ref(false)
const remoteAvailable = ref<boolean>()
const textByChapter = reactive<Record<string, string>>({})
const activeChapter = computed(() => chapters.value?.find(chapter => chapter.id === openId.value))
const chapterText = computed({
  get: () => activeChapter.value
    ? textByChapter[activeChapter.value.id] ?? bookChapterSpeechText(props.bookText || '', activeChapter.value.title)
    : '',
  set: value => { if (openId.value) textByChapter[openId.value] = value },
})
const running = ref(false)
const status = ref('')
const error = ref('')
let controller: AbortController | undefined
let job: { id: string; voice: BiographyVoice; text: string; provider: typeof provider.value; parts: string[]; audio: Blob[]; bytes: number } | undefined

onMounted(async () => {
  localAvailable.value = window.location.origin === sonaboCmsOrigin
  try {
    remoteAvailable.value = (await $fetch('/api/admin/sonabo-status')).available
    if (!remoteAvailable.value && localAvailable.value) provider.value = 'sonabo-mac'
  } catch { if (localAvailable.value) provider.value = 'sonabo-mac' }
})
onBeforeUnmount(() => controller?.abort())

async function generate(chapter: BookAudioChapter, voice: BiographyVoice) {
  if (pending.value || running.value) return
  error.value = ''
  status.value = ''
  const text = chapterText.value.trim()
  const selectedProvider = provider.value
  if (!text) { error.value = 'Տեղադրիր այս գլխի տեքստը։'; return }
  if (selectedProvider === 'sonabo-mac' && !/^[a-f0-9]{32}$/i.test(pairingCode.value.trim())) {
    error.value = 'Մուտքագրիր Sonabo-ի միացման կոդը Terminal-ից։'
    return
  }
  if (selectedProvider === 'sonabo' && remoteAvailable.value === false) {
    error.value = 'Հեռակա Sonabo-ն դեռ կարգավորված չէ։'
    return
  }
  if (!job || job.id !== chapter.id || job.voice !== voice || job.text !== text || job.provider !== selectedProvider) {
    job = { id: chapter.id, voice, text, provider: selectedProvider, parts: cmsSpeechParts('BOOK', '', {}, bookSpeechText(text)), audio: [], bytes: 0 }
  }
  const current = job
  const request = new AbortController()
  controller = request
  pending.value++
  running.value = true
  try {
    for (const part of current.parts.slice(current.audio.length)) {
      status.value = `Պատրաստվում է ${current.audio.length + 1} / ${current.parts.length}`
      const audio = await fetchCmsSpeechPart(part, voice, selectedProvider, pairingCode.value, request.signal)
      request.signal.throwIfAborted()
      if (current.bytes + audio.size > bookRecordingMaxBytes) {
        job = undefined
        throw new Error('Ձայնագրությունը գերազանցում է 400 MiB-ը։ Բաժանիր գլուխը փոքր մասերի։')
      }
      current.bytes += audio.size
      current.audio.push(audio)
    }
    status.value = 'Վերբեռնվում է MP3-ը…'
    const url = await uploadBookRecording(new Blob(current.audio, { type: 'audio/mpeg' }), percent => {
      status.value = `Վերբեռնվում է ${percent}%`
    }, request.signal)
    request.signal.throwIfAborted()
    chapters.value = chapters.value?.map(entry => entry.id === chapter.id
      ? { ...entry, recordings: { ...entry.recordings, [voice]: url } }
      : entry)
    job = undefined
    status.value = 'MP3-ը կցված է։ Պահպանիր կամ հրապարակիր գիրքը։'
  } catch (cause) {
    status.value = ''
    if (!request.signal.aborted) error.value = cause instanceof Error ? cause.message : 'Չհաջողվեց պատրաստել կամ կցել MP3-ը։'
    if (job && current.audio.length) status.value = 'Նույն ձայնի կոճակով կարող ես շարունակել պահված հատվածից։'
  } finally {
    pending.value--
    running.value = false
    controller = undefined
  }
}

function addChapter() {
  const entries = chapters.value || []
  if (entries.length >= bookAudioChapterLimit) return
  const chapter = { id: crypto.randomUUID(), title: '', recordings: {} }
  chapters.value = [...entries, chapter]
  openId.value = chapter.id
}

function moveChapter(index: number, offset: number) {
  const entries = [...(chapters.value || [])]
  const target = index + offset
  if (target < 0 || target >= entries.length) return
  const [chapter] = entries.splice(index, 1)
  entries.splice(target, 0, chapter!)
  chapters.value = entries
}

function removeChapter(id: string) {
  chapters.value = chapters.value?.filter(chapter => chapter.id !== id)
  if (openId.value === id) openId.value = undefined
}

function toggleChapter(id: string) {
  openId.value = openId.value === id ? undefined : id
  status.value = ''
  error.value = ''
}
</script>

<template>
  <section class="audio-chapters" :aria-labelledby="headingId">
    <h2 :id="headingId">Ձայնագրություններ ըստ գլուխների</h2>
    <p>Ավելացրու գլուխներն ըստ հերթականության և յուրաքանչյուրին կցիր առնվազն մեկ MP3։ Յուրաքանչյուր ֆայլը կարող է լինել մինչև 400 MiB։ Գրադարանում գլուխները կհնչեն ըստ այս հերթականության։</p>
    <ol v-if="chapters?.length" class="chapter-list">
      <li v-for="(chapter, index) in chapters" :key="chapter.id" class="chapter-item">
        <div class="chapter-bar">
          <button type="button" class="chapter-toggle" :aria-expanded="openId === chapter.id"
            :disabled="pending > 0" @click="toggleChapter(chapter.id)">
            {{ index + 1 }}. {{ chapter.title || 'Անվերնագիր գլուխ' }}
          </button>
          <button type="button" :aria-label="`Գլուխ ${index + 1}․ տեղափոխել վերև`" :disabled="pending > 0 || index === 0" @click="moveChapter(index, -1)"><ArrowUp :size="16" /></button>
          <button type="button" :aria-label="`Գլուխ ${index + 1}․ տեղափոխել ներքև`" :disabled="pending > 0 || index === chapters.length - 1" @click="moveChapter(index, 1)"><ArrowDown :size="16" /></button>
          <button type="button" :aria-label="`Հեռացնել ${index + 1}-րդ գլուխը`" :disabled="pending > 0" @click="removeChapter(chapter.id)"><Trash2 :size="16" /></button>
        </div>
        <div v-if="openId === chapter.id" class="chapter-body">
          <label>Գլխի վերնագիր
            <input v-model="chapter.title" type="text" :maxlength="bookAudioChapterTitleLimit" />
          </label>
          <label>Ընթերցվող տեքստը
            <textarea v-model="chapterText" rows="4" :disabled="running" placeholder="Տեղադրիր այս գլխի տեքստը" />
          </label>
          <label>Sonabo-ի ծառայություն
            <select v-model="provider" :disabled="running">
              <option value="sonabo" :disabled="remoteAvailable === false && localAvailable">Հեռակա Sonabo{{ remoteAvailable === false ? ' · կարգավորված չէ' : '' }}</option>
              <option v-if="localAvailable" value="sonabo-mac">Sonabo՝ այս MacBook-ում</option>
            </select>
          </label>
          <label v-if="provider === 'sonabo-mac'">Միացման կոդ
            <input v-model="pairingCode" type="password" autocomplete="off" spellcheck="false" :disabled="running" />
          </label>
          <div class="generate-actions">
            <button v-for="voice in bookRecordingVoices" :key="voice" type="button" class="chapter-add"
              :disabled="pending > 0" @click="generate(chapter, voice)">
              {{ voiceLabels[voice] }} · {{ chapter.recordings[voice] ? 'Նորից պատրաստել MP3' : 'Պատրաստել և կցել MP3' }}
            </button>
            <button v-if="running" type="button" class="chapter-add" @click="controller?.abort()">Դադարեցնել</button>
          </div>
          <p v-if="status" role="status">{{ status }}</p>
          <p v-if="error" class="generation-error" role="alert">{{ error }}</p>
          <LazyAdminBookRecordingField v-model="chapter.recordings" chapter :disabled="running" />
        </div>
      </li>
    </ol>
    <button type="button" class="chapter-add" :disabled="pending > 0 || (chapters?.length || 0) >= bookAudioChapterLimit" @click="addChapter"><Plus :size="16" /> Ավելացնել գլուխ</button>
  </section>
</template>

<style scoped>
.audio-chapters,.chapter-list,.chapter-body{display:grid;gap:12px}
.audio-chapters{padding:20px;border:1px solid #293f59;border-radius:14px;background:#0b192b}
h2{font-size:15px;font-weight:750;color:#edf1fa}
p,label{font-size:13px;color:#b6c6dc}
.chapter-list{padding:0;margin:0;list-style:none}
.chapter-item{min-width:0;border:1px solid #304661;border-radius:9px;padding:10px}
.chapter-bar{display:flex;align-items:center;gap:6px}
.chapter-bar button,.chapter-add{min-height:34px;border:1px solid #304661;border-radius:7px;padding:5px 8px;color:#dae5f4}
.chapter-bar .chapter-toggle{flex:1;min-width:0;text-align:left;overflow-wrap:anywhere}
.chapter-body{margin-top:12px}
label{display:grid;gap:6px}
input,textarea,select{width:100%;padding:8px;border:1px solid #304661;border-radius:7px;background:#101f32;color:#edf1fa}
.generate-actions{display:flex;flex-wrap:wrap;gap:8px}
.generation-error{color:#edb1ab}
.chapter-add{justify-self:start;display:flex;align-items:center;gap:6px;color:#ebc78a}
button:disabled{opacity:.45}
</style>
