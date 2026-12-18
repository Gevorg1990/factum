<script setup lang="ts">
import { attachPreview, preparePreview } from '../utils/cardPreview'

const props = defineProps<{ src: string; poster: string }>()
const video = ref<HTMLVideoElement | null>(null)
const completed = ref(false)
const replayFrame = ref<HTMLCanvasElement | null>(null)
const holdingLastFrame = ref(false)
const posterVisible = ref(true)
let frameCallback: number | undefined
let card: HTMLElement | null = null
let observer: IntersectionObserver | undefined
let visible = false
let canPrepare = false
let stopPreparing: (() => void) | undefined
let releasePreview: (() => void) | undefined
let hovered = false
let focused = false
let disposed = false
let playbackVersion = 0
function shouldPlay() {
  return !disposed && visible && (hovered || focused) && !document.hidden
}
function updatePlayback() {
  const element = video.value
  if (!element) return
  if (canPrepare && !disposed && !document.hidden && !hovered && !focused && !element.getAttribute('src') && canHover()) {
    stopPreparing ??= preparePreview(props.src)
  } else {
    stopPreparing?.()
    stopPreparing = undefined
  }
  const version = ++playbackVersion
  if (frameCallback !== undefined) element.cancelVideoFrameCallback?.(frameCallback)
  frameCallback = undefined
  if (completed.value) {
    element.pause()
    return
  }
  if (!shouldPlay()) {
    element.pause()
    // Release a request abandoned while the pointer crossed another card.
    // Once metadata arrives, retain the media and the user's place in it.
    if (!releasePreview && element.readyState === 0 && element.getAttribute('src')) {
      element.removeAttribute('src')
      element.preload = 'none'
      element.load()
    }
    return
  }
  // Set media properties before play(), including on browsers that treat the
  // HTML muted attribute only as the initial default.
  element.muted = true
  element.defaultMuted = true
  element.playsInline = true
  if (!element.getAttribute('src')) {
    element.preload = 'auto'
    releasePreview = attachPreview(element, props.src, () => {
      releasePreview = undefined
      if (disposed) return
      posterVisible.value = true
      if (shouldPlay()) {
        element.src = props.src
        updatePlayback()
      } else {
        element.removeAttribute('src')
        element.preload = 'none'
        element.load()
      }
    })
    if (!releasePreview) element.src = props.src
  }
  void element.play().then(() => {
    if (version !== playbackVersion) return
    if (!shouldPlay()) { element.pause(); return }
    if (holdingLastFrame.value) {
      const reveal = () => {
        if (version !== playbackVersion || !shouldPlay()) return
        frameCallback = undefined
        holdingLastFrame.value = false
      }
      if (typeof element.requestVideoFrameCallback === 'function') frameCallback = element.requestVideoFrameCallback(reveal)
      else reveal()
    }
  }).catch(() => { /* Keep the native poster/frame visible when playback is blocked. */ })
}
function showFirstFrame() {
  if (shouldPlay() && video.value && video.value.readyState >= 2) posterVisible.value = false
}
function finishPlayback() {
  // A card preview repeats only while the user is still engaging with the card.
  if (shouldPlay()) return
  completed.value = true
}
async function startPreview() {
  if (completed.value && video.value) {
    const element = video.value
    const canvas = replayFrame.value
    try {
      if (canvas && element.videoWidth && element.videoHeight) {
        canvas.width = element.videoWidth
        canvas.height = element.videoHeight
        const context = canvas.getContext('2d')
        if (context) {
          context.drawImage(element, 0, 0)
          holdingLastFrame.value = true
          await nextTick()
          // Commit the opaque final frame before seeking the video underneath.
          void canvas.offsetWidth
        }
      }
    } catch { /* Playback still works if a frame cannot be copied. */ }
    if (disposed) return
    completed.value = false
    element.currentTime = 0
  }
  updatePlayback()
}
function pointerEnter(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  hovered = true
  // A pointer inside the card confirms visibility without waiting for the observer.
  visible = true
  void startPreview()
}
function pointerLeave() { hovered = false; updatePlayback() }
function canHover() { return window.matchMedia('(hover: hover) and (pointer: fine)').matches }
function focusIn() {
  if (!canHover() || !card?.matches(':focus-visible')) return
  const entering = !focused && !hovered
  focused = true
  if (entering) void startPreview()
  else updatePlayback()
}
function focusOut(event: FocusEvent) {
  focused = Boolean(card?.contains(event.relatedTarget as Node | null))
  updatePlayback()
}
onMounted(() => {
  card = video.value?.closest('a') ?? video.value?.parentElement ?? null
  card?.addEventListener('pointerenter', pointerEnter)
  card?.addEventListener('pointerleave', pointerLeave)
  card?.addEventListener('focusin', focusIn)
  card?.addEventListener('focusout', focusOut)
  document.addEventListener('visibilitychange', updatePlayback)
  if ('IntersectionObserver' in window && video.value) {
    observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1]
      if (!entry) return
      visible = entry.isIntersecting && entry.intersectionRatio >= .1
      canPrepare = visible && entry.intersectionRatio >= .25
      updatePlayback()
    }, { threshold: [0, .1, .25] })
    observer.observe(video.value)
  } else visible = true
  // Hydration can attach listeners after the mouse has already entered the card.
  if (canHover() && card?.matches(':hover')) pointerEnter({ pointerType: 'mouse' } as PointerEvent)
})
onBeforeUnmount(() => {
  disposed = true
  playbackVersion++
  if (frameCallback !== undefined) video.value?.cancelVideoFrameCallback?.(frameCallback)
  observer?.disconnect()
  card?.removeEventListener('pointerenter', pointerEnter)
  card?.removeEventListener('pointerleave', pointerLeave)
  card?.removeEventListener('focusin', focusIn)
  card?.removeEventListener('focusout', focusOut)
  document.removeEventListener('visibilitychange', updatePlayback)
  video.value?.pause()
  stopPreparing?.()
  releasePreview?.()
})
</script>

<template>
  <div class="card-video" aria-hidden="true">
    <video ref="video" muted playsinline loop @loadeddata="showFirstFrame" @playing="showFirstFrame" @ended="finishPlayback" preload="none" tabindex="-1" />
    <Transition name="poster">
      <img v-if="posterVisible" class="video-poster" :src="poster" alt="" loading="lazy" decoding="async" />
    </Transition>
    <canvas ref="replayFrame" class="replay-frame" :class="{ 'is-holding': holdingLastFrame }" />
  </div>
</template>

<style scoped>
.card-video { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; pointer-events: none; }
.card-video > :is(img, video, canvas) { position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-width: none; margin: 0; padding: 0; border: 0; object-fit: cover; object-position: inherit; }
.video-poster { z-index: 1; }
.video-poster.poster-leave-active { transition: opacity 580ms ease-in-out; }
.video-poster.poster-leave-to { opacity: 0; }
.replay-frame { z-index: 2; }
.replay-frame { opacity: 0; transition: opacity 260ms ease; }
.replay-frame.is-holding { opacity: 1; transition: none; }
@media (prefers-reduced-motion: reduce) { .video-poster.poster-leave-active, .replay-frame { transition: none; } }
</style>
