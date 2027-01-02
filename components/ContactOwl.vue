<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'

const props = defineProps<{ sent: boolean }>()
const perch = ref<HTMLElement>()
const flight = ref<Record<string, string>>()

let context: AudioContext | undefined
let sound: Promise<AudioBuffer | null> | undefined
let playing: AudioBufferSourceNode | undefined

// Unlock audio in the submit gesture, but wait for confirmed delivery to play it.
function prepareSound() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.AudioContext) return
  try {
    const ctx = context ??= new AudioContext()
    void ctx.resume().catch(() => {})
    sound ??= fetch('/audio/owl-flight.mp3')
      .then(response => response.arrayBuffer())
      .then(bytes => ctx.decodeAudioData(bytes))
      .catch(() => null)
  } catch { /* Sound is optional, including in restricted browsers. */ }
}
defineExpose({ prepareSound })

async function playWings() {
  const currentFlight = flight.value
  const started = performance.now()
  const buffer = await sound
  const offset = (performance.now() - started) / 1000
  if (!buffer || !currentFlight || currentFlight !== flight.value || context?.state !== 'running' || offset >= buffer.duration) return
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(context.destination)
  playing = source
  source.start(0, offset)
}

function endFlight() {
  flight.value = undefined
  playing?.stop()
  playing = undefined
}

onBeforeUnmount(() => {
  endFlight()
  void context?.close()
})

watch(() => props.sent, async (sent, _, onCleanup) => {
  endFlight()
  if (!sent || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  let cancelled = false
  onCleanup(() => { cancelled = true })
  // Measure after the success panel has received focus and scrolled into view.
  await nextTick()
  if (cancelled || !perch.value) return
  const target = perch.value.parentElement?.querySelector('.sent-icon')?.getBoundingClientRect()
  if (!target) return
  const rect = perch.value.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const left = Math.random() < .5
  const dx = target.left + target.width / 2 - x
  const dy = target.top + target.height / 2 - y - 16
  const endX = left ? -x - 160 : innerWidth - x + 160
  flight.value = {
    '--x': x+'px', '--y': y+'px', '--dx': dx+'px', '--dy': dy+'px',
    '--exit-x': endX+'px', '--exit-y': -(y + 130 + Math.random()*innerHeight*.45)+'px',
    '--bank': left ? '-19deg' : '19deg',
  }
}, { flush: 'post' })
</script>

<template>
  <div ref="perch" class="perch" aria-hidden="true">
    <div v-if="!sent || flight" :class="{ sky: flight }" :style="flight">
      <div class="courier" @animationstart.self="playWings" @animationend.self="endFlight">
        <div class="owl-pose" />
        <div v-if="!flight" class="owl-head"><div class="eyelids" /></div>
      </div>
      <svg v-if="flight" class="letter" width="44" height="32" viewBox="0 0 44 32">
        <rect x="1" y="1" width="42" height="30" rx="4" fill="#ffedc5" stroke="#b87535" stroke-width="2"/>
        <path d="M3 29L22 13 41 29M2 4L22 19 42 4" fill="#ffe1a0" stroke="#c78639" stroke-width="1.6"/>
        <circle cx="22" cy="18" r="4" fill="#b54435"/>
      </svg>
    </div>
  </div>
</template>

<style scoped>
/* The top strip contains the open and closed eyes. The two rows below it
   share a beak anchor so the envelope stays attached through each beat. */
.perch { position:absolute; right:8%; top:-92px; width:100px; height:100px; pointer-events:none; z-index:12 }
.courier { position:relative; width:100px; height:100px; filter:drop-shadow(0 3px 3px #02081866) }
.owl-pose, .owl-head, .eyelids {
  position:absolute; inset:0;
  background:url('/images/contact-owl.webp') no-repeat;
  background-size:400% 360%;
}
.perch > div:not(.sky) .owl-pose {
  clip-path:polygon(0 35%,40% 35%,47% 30%,72% 30%,81% 35%,100% 35%,100% 100%,0 100%);
}
.owl-head {
  clip-path:polygon(0 0,100% 0,100% 34%,76% 34%,66% 37%,58% 37%,46% 34%,0 34%);
  transform-origin:61% 32%;
  animation:listen 9s cubic-bezier(.42,0,.32,1) infinite;
}
.eyelids {
  background-position:33.33333% 0;
  clip-path:inset(15% 24% 85% 47%);
  animation:blink 7.6s ease-in-out infinite;
}
@keyframes listen {
  0%,5%,100% { transform:rotate(0) }
  18% { transform:translate(-1px,1px) rotate(-11deg) }
  26% { transform:translate(-1px,.5px) rotate(-9deg) }
  38%,45% { transform:rotate(0) }
  57% { transform:translate(1px,-.5px) rotate(8deg) }
  69% { transform:translate(.8px,0) rotate(7deg) }
  81% { transform:rotate(0) }
  89% { transform:translateY(1.6px) rotate(-2deg) }
}
@keyframes blink {
  0%,12%,15%,65%,68%,100% { clip-path:inset(15% 24% 85% 47%) }
  13.3%,13.9%,66.3%,66.9% { clip-path:inset(15% 24% 72% 47%) }
}
.sky { position:fixed; inset:0; overflow:hidden; pointer-events:none }
.sky .courier, .letter { position:absolute; left:var(--x); top:var(--y); animation:delivery 2.2s both }
.sky .courier { width:280px; height:182px; margin:-91px 0 0 -140px }
.sky .owl-pose { background-size:560px 504px; animation:flap .46s step-end infinite }
.letter { margin:0 0 0 -22px; transform-origin:50% 0; animation-name:carry }
@keyframes flap {
  0%,100% { background-position:0 -140px }
  16%,84% { background-position:-280px -140px }
  30%,68% { background-position:0 -322px }
  46% { background-position:-280px -322px }
}
@keyframes delivery {
  0% { transform:translate(0,0); animation-timing-function:ease-in-out }
  12% { transform:translate(4px,-17px) rotate(-7deg); animation-timing-function:ease-in-out }
  42%,50% { transform:translate(var(--dx),var(--dy)); animation-timing-function:cubic-bezier(.36,0,.65,.75) }
  100% { transform:translate(var(--exit-x),var(--exit-y)) rotate(var(--bank)) scale(.52) }
}
@keyframes carry {
  0%,50% { transform:translate(var(--dx),var(--dy)); animation-timing-function:cubic-bezier(.36,0,.65,.75) }
  100% { transform:translate(var(--exit-x),var(--exit-y)) rotate(var(--bank)) scale(.52) }
}
@media (prefers-reduced-motion:reduce) { .perch * { animation:none !important } .sky { display:none } }
</style>
