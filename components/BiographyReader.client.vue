<script setup lang="ts">
import { Volume2, Pause, Play, Square } from 'lucide-vue-next'
import type { Person } from '~/data/personTypes'

const props = defineProps<{ person: Person }>()
const player = ref<HTMLAudioElement>()
const voices = computed(() => {
  const saved = props.person.audioRecordings
  return (['male', 'female'] as const).filter(option => saved?.[option])
})
const voice = ref<'female' | 'male'>(voices.value[0] ?? 'male')
const recording = computed(() => props.person.audioRecordings?.[voice.value])
const speed = ref(1)
const state = ref<'idle' | 'loading' | 'reading' | 'paused'>('idle')
const error = ref('')
const available = ref<boolean | null>(null)
let generation = 0
let part = 0
let count = 0
let audioUrl = ''
let request: AbortController | undefined
let prepared: { part: number; controller: AbortController; audio: Promise<Blob | null> } | undefined

// Each synthesized part has the same text in both voices. A pair of
// uploaded recordings instead covers the whole biography in each file.
let resume: { seconds: number; fraction?: number; paused: boolean } | undefined

function applySpeed() {
  if (!player.value) return
  player.value.playbackRate = speed.value
  player.value.preservesPitch = true
}

function releaseAudio() {
  const audio = player.value
  if (audio) {
    audio.onloadedmetadata = null
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
  if (audioUrl) URL.revokeObjectURL(audioUrl)
  audioUrl = ''
}
function cancelSource() {
  generation++
  request?.abort()
  request = undefined
  prepared?.controller.abort()
  prepared = undefined
  releaseAudio()
}
function stop() {
  cancelSource()
  resume = undefined
  part = 0
  state.value = 'idle'
}
async function status() {
  const personId = props.person.id
  const result = await $fetch<{ available: boolean; chunks: number }>('/api/biography-speech', { query: { personId } })
  if (personId !== props.person.id) return false
  available.value = result.available
  count = result.chunks
  return result.available && count > 0
}
async function fetchPart(index: number, signal: AbortSignal): Promise<Blob> {
  const response = await fetch('/api/biography-speech', {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ personId: props.person.id, voice: voice.value, part: index }),
  })
  if (!response.ok) {
    if (response.status === 503 && !signal.aborted) available.value = false
    throw new Error('Speech unavailable')
  }
  return response.blob()
}
function prepareNext(token: number) {
  if (recording.value || token !== generation || part + 1 >= count || prepared) return
  const controller = new AbortController()
  prepared = { part: part + 1, controller, audio: fetchPart(part + 1, controller.signal).catch(() => null) }
}
async function startAudio(token: number) {
  const audio = player.value
  if (!audio || token !== generation) return
  applySpeed()
  try {
    await audio.play()
    if (token !== generation) return
    state.value = 'reading'
    prepareNext(token)
  } catch (failure) {
    if (token !== generation) return
    state.value = 'paused'
    error.value = failure instanceof DOMException && failure.name === 'NotAllowedError'
      ? 'Ձայնը պատրաստ է։ Սեղմիր «Շարունակել»՝ լսելու համար։'
      : 'Չհաջողվեց շարունակել ընթերցումը։ Փորձիր կրկին։'
  }
}
function loadSource(src: string, token: number) {
  const audio = player.value
  if (!audio || token !== generation) return
  audio.src = src
  if (!resume) return startAudio(token)

  // Seek before playing. Voices can take different times to say the same text.
  const saved = resume
  audio.onloadedmetadata = () => {
    if (token !== generation || audio.readyState < 1) return
    audio.onloadedmetadata = null
    const duration = audio.duration
    const known = Number.isFinite(duration) && duration > 0
    const target = known && saved.fraction !== undefined ? saved.fraction * duration : saved.seconds
    audio.currentTime = known ? Math.min(target, Math.max(0, duration - 0.01)) : target
    resume = undefined
    applySpeed()
    if (saved.paused) state.value = 'paused'
    else void startAudio(token)
  }
  audio.load()
}
async function playPart(token: number) {
  if (!player.value || token !== generation) return
  state.value = 'loading'
  try {
    if (recording.value) {
      // Stream the published file directly, only after the visitor presses play.
      await loadSource(recording.value, token)
      return
    }
    if (available.value !== true || count < 1) {
      const ready = await status()
      if (token !== generation) return
      if (!ready) throw new Error('Speech unavailable')
    }
    let blob: Blob | null = null
    if (prepared?.part === part) {
      const next = prepared
      prepared = undefined
      request = next.controller
      blob = await next.audio
    }
    if (token !== generation) return
    if (!blob) {
      request = new AbortController()
      blob = await fetchPart(part, request.signal)
    }
    if (token !== generation) return
    releaseAudio()
    audioUrl = URL.createObjectURL(blob)
    await loadSource(audioUrl, token)
  } catch {
    if (token !== generation) return
    if (resume || part > 0) {
      cancelSource()
      state.value = 'paused'
    } else stop()
    error.value = available.value === false ? 'Ձայնային ծառայությունը դեռ միացված չէ։' : 'Չհաջողվեց միացնել ընթերցումը։ Փորձիր կրկին։'
  }
}
async function play() {
  error.value = ''
  if (state.value === 'paused' && !resume && player.value?.src) return startAudio(generation)
  if (resume) resume.paused = false
  await playPart(generation)
}
function pause() {
  player.value?.pause()
  state.value = 'paused'
}
function playbackError() {
  if (state.value === 'idle' || !player.value?.error) return
  if (resume) {
    cancelSource()
    state.value = 'paused'
  } else stop()
  error.value = 'Ձայնագրությունը չբեռնվեց։ Փորձիր կրկին։'
}
function next() {
  if (state.value !== 'reading') return
  if (recording.value || ++part >= count) stop()
  else void playPart(generation)
}
function switchVoice() {
  error.value = ''
  if (state.value === 'idle') return
  const audio = player.value
  // While a switch is pending retain the original position. When advancing
  // between parts the old audio is at its end, but the new part starts at 0.
  if (!resume && state.value !== 'loading' && audio) {
    const seconds = audio.currentTime || 0
    const duration = audio.duration
    resume = {
      seconds, paused: state.value === 'paused',
      fraction: Number.isFinite(duration) && duration > 0 ? seconds / duration : undefined,
    }
  }
  cancelSource()
  void playPart(generation)
}
watch([() => props.person.id, voice, recording], ([id, selected], [previousId, previousVoice]) => {
  if (id === previousId && selected !== previousVoice) return switchVoice()
  stop()
  error.value = ''
  available.value = null
  count = 0
  voice.value = voices.value[0] ?? 'male'
})
watch(speed, applySpeed)
onMounted(() => { if (!recording.value) void status().catch(() => {}) })
onBeforeUnmount(stop)
</script>

<template>
  <section class="biography-reader mt-6" aria-label="Կենսագրության ձայնային ընթերցում">
    <div class="flex items-center gap-2 flex-wrap">
      <Volume2 :size="20" class="gold" aria-hidden="true" />
      <strong>Լսել կենսագրությունը</strong>
    </div>
    <div class="reader-settings mt-4">
      <VoiceChoice v-model="voice" name="biography-reader-voice" :voices="voices.length ? voices : undefined" />
      <div class="reader-speed">
        <p id="biography-speed-label" class="text-sm">Ընթերցման արագությունը</p>
        <div class="reader-speed-options mt-2" role="group" aria-labelledby="biography-speed-label">
          <button v-for="value in [1, 1.25, 1.5, 1.75, 2]" :key="value" type="button" :aria-pressed="speed === value" :aria-label="`${value} անգամ արագություն`" :class="{ 'is-selected': speed === value }" @click="speed = value">{{ value }}×</button>
        </div>
      </div>
    </div>
    <audio ref="player" preload="none" @loadedmetadata="applySpeed" @ended="next" @error="playbackError" />
    <div class="reader-actions mt-3">
      <button type="button" class="btn-secondary reader-primary" :disabled="state === 'loading'" @click="state === 'reading' ? pause() : play()">
        <Pause v-if="state === 'reading'" :size="16" aria-hidden="true" /><Play v-else :size="16" aria-hidden="true" />
        {{ state === 'loading' ? 'Սպասիր…' : state === 'reading' ? 'Դադար տալ' : state === 'paused' ? 'Շարունակել' : 'Լսել' }}
      </button>
      <button type="button" class="btn-secondary reader-stop" :class="{ 'is-hidden': state === 'idle' }" :disabled="state === 'idle'" :aria-hidden="state === 'idle'" @click="stop"><Square :size="16" aria-hidden="true" /> Դադարեցնել</button>
    </div>
    <p class="reader-status muted text-sm mt-3" :role="error ? 'alert' : 'status'" aria-live="polite">
      <span>
      <template v-if="error">{{ error }}</template>
      <template v-else-if="!recording && available === false">Ձայնային ծառայությունը դեռ միացված չէ։</template>
      <template v-else-if="state === 'loading'">Ընթերցումը պատրաստվում է…</template>
      <template v-else-if="state === 'paused'">Ընթերցումը դադար է տրված։</template>
      <template v-else-if="state === 'reading'">Կարդում է կենսագրությունը…</template>
      <template v-else>Կենսագրության ընթերցում՝ ընտրված հայերեն ձայնով։</template>
      </span>
    </p>
  </section>
</template>

<style scoped>
.biography-reader { border: 1px solid #dfc38f44; border-radius: 12px; padding: 16px; background: #dfc38f08; }
button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; }
button > svg { flex-shrink: 0; }
.reader-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.reader-primary { min-width: 160px; }
.reader-stop.is-hidden { visibility: hidden; }
.reader-status { display: grid; line-height: 1.8; }
.reader-status::before { content: 'Կենսագրության ընթերցում՝ ընտրված հայերեն ձայնով։'; grid-area: 1 / 1; visibility: hidden; }
.reader-status > span { grid-area: 1 / 1; }
.reader-settings { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 16px; }
.reader-settings > div { min-width: 0; }
.reader-speed-options { display: flex; flex-wrap: wrap; gap: 8px; }
.reader-speed-options button { min-height: 38px; min-width: 48px; padding: 6px 10px; border: 1px solid #8997c055; border-radius: 10px; font-size: 12px; }
.reader-speed-options button:hover { border-color: #dfc38f99; background: #dfc38f0d; }
.reader-speed-options button.is-selected { border-color: #dfc38f; background: #dfc38f18; box-shadow: inset 0 0 0 1px #dfc38f; }
.reader-speed-options button:focus-visible { outline: 2px solid #dfc38f; outline-offset: 3px; }
@media (max-width: 1023px) { .reader-settings { grid-template-columns: 1fr; } }
</style>
