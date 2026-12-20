<script setup lang="ts">
import { Brain, UserRound, Menu, X, Check, ChevronRight, House, BookOpen, Atom, Globe2, BookMarked, LibraryBig, Palette } from 'lucide-vue-next'
import { SAVE_ANIMATION_EVENT, animateSaveFlight, type SaveAnimationDetail, type SaveFlight } from '~/utils/saveAnimation'
const nav=[{to:'/',label:'Գլխավոր',icon:House,color:'#efc984'},{to:'/subjects',label:'Հանրագիտարան',icon:BookOpen,color:'#82c6eb'},{to:'/periodic-table',label:'Մենդելեևի աղյուսակ',icon:Atom,color:'#b2a2f4'},{to:'/globe',label:'Երկրագունդ',icon:Globe2,color:'#83d5b6'},{to:'/bible',label:'Աստվածաշունչ',icon:BookMarked,color:'#edb48a'},{to:'/library',label:'Գրադարան',icon:LibraryBig,color:'#d9b783'},{to:'/art',label:'Արվեստ',icon:Palette,color:'#e2ad94'}]
const mobile = ref(false)
const menuButton = ref<HTMLButtonElement>()
const menuPanel = ref<HTMLElement>()

function isCurrentSection(path: string, target: string) {
  if (path.replace(/\/$/, '') === target.replace(/\/$/, '')) return true
  return target === '/subjects' && (path.startsWith('/subjects/') || path.startsWith('/articles/'))
}

function dismissOutside(event: Event) {
  if (!mobile.value || !(event.target instanceof Node)) return
  if (!menuPanel.value?.contains(event.target) && !menuButton.value?.contains(event.target)) {
    mobile.value = false
  }
}

function closeWithEscape() {
  if (!mobile.value) return
  mobile.value = false
  menuButton.value?.focus({ preventScroll: true })
}

useProgress()
const savePulse = ref(false)
const flights = new Set<SaveFlight>()
let disposed = false
let pulseTimer: ReturnType<typeof setTimeout> | undefined
async function pulseSavedButton() {
  clearTimeout(pulseTimer)
  savePulse.value = false
  await nextTick()
  if (disposed) return
  savePulse.value = true
  pulseTimer = setTimeout(() => { savePulse.value = false }, 900)
}
async function handleSaveAnimation(event: Event) {
  const target = document.querySelector<HTMLElement>('[data-save-target]')
  const origin = (event as CustomEvent<SaveAnimationDetail>).detail?.origin
  if (!target || !origin || typeof target.animate !== 'function') {
    void pulseSavedButton()
    return
  }
  const rect = target.getBoundingClientRect()
  let flight: SaveFlight
  try {
    flight = animateSaveFlight(origin, { x:rect.left + rect.width / 2, y:rect.top + rect.height / 2 })
  } catch {
    void pulseSavedButton()
    return
  }
  flights.add(flight)
  const arrived = await flight.finished
  flights.delete(flight)
  if (arrived && !disposed) void pulseSavedButton()
}
onMounted(() => {
  window.addEventListener(SAVE_ANIMATION_EVENT, handleSaveAnimation)
  window.addEventListener('pointerdown', dismissOutside, true)
  window.addEventListener('focusin', dismissOutside)
})
onUnmounted(() => {
  window.removeEventListener('pointerdown', dismissOutside, true)
  window.removeEventListener('focusin', dismissOutside)
  disposed = true
  window.removeEventListener(SAVE_ANIMATION_EVENT, handleSaveAnimation)
  clearTimeout(pulseTimer)
  flights.forEach(flight => flight.cancel())
  flights.clear()
})
</script>
<template>
<header class="factum-header" @keydown.esc="closeWithEscape"><div class="header-inner">
<NuxtLink to="/" prefetch-on="interaction" class="brand" aria-label="COGNITIO գլխավոր էջ"><span class="brand-icon"><Brain :size="38" :stroke-width="1.4"/></span><span><strong>COGNITIO</strong><small>ԳԻՏԵԼԻՔԻ ԱՇԽԱՐՀ</small></span></NuxtLink>
<nav class="desktop-nav" aria-label="Հիմնական նավիգացիա"><NuxtLink v-for="(item,i) in nav" :key="item.to" :to="item.to" prefetch-on="interaction" class="sculpture-link" :aria-label="item.label" :style="{'--icon-color':item.color,'--spin-delay':`${i*-3}s`}" active-class="nav-active"><NavSculpture :icon="item.icon"/><span class="nav-tooltip">{{item.label}}</span></NuxtLink></nav>
<div class="header-actions"><NuxtLink prefetch-on="interaction" to="/profile" aria-label="Իմ COGNITIO-ը" data-save-target class="sign-in" :class="{ 'save-pulse': savePulse }"><UserRound :size="17"/> Իմ COGNITIO-ը<span v-if="savePulse" class="save-sparkle" aria-hidden="true">✦</span></NuxtLink><span class="sr-only" role="status">{{ savePulse ? 'Ավելացվեց Իմ COGNITIO-ում' : '' }}</span><button ref="menuButton" type="button" class="mobile-menu" :aria-label="mobile ? 'Փակել ընտրացանկը' : 'Բացել ընտրացանկը'" :aria-expanded="mobile" aria-controls="mobile-site-nav" @click="mobile=!mobile"><X v-if="mobile"/><Menu v-else/></button></div>
</div>
  <Transition name="mobile-nav">
    <div v-if="mobile" id="mobile-site-nav" ref="menuPanel" class="mobile-nav-collapse">
      <nav class="mobile-nav" aria-label="Հիմնական նավիգացիա">
        <NuxtLink
          v-for="(item, i) in nav" :key="item.to" :to="item.to" prefetch-on="interaction"
          class="mobile-section" :style="{ '--icon-color': item.color, '--spin-delay': `${i * -3}s` }"
          :aria-current="isCurrentSection($route.path, item.to) ? ($route.path === item.to ? 'page' : 'location') : undefined"
          @click="mobile = false"
        >
          <span class="mobile-section-icon"><NavSculpture :icon="item.icon" /></span>
          <span class="mobile-section-name">{{ item.label }}</span>
          <Check v-if="isCurrentSection($route.path, item.to)" :size="18" aria-hidden="true" />
          <ChevronRight v-else :size="16" aria-hidden="true" />
        </NuxtLink>
      </nav>
    </div>
  </Transition>
</header>
</template>

<style scoped>

:global(html:not(.factum-light)) .factum-header{background:linear-gradient(180deg,#080e1e70,#080e1e45);border-bottom-color:#a7bfdf24}
:global(html.factum-light) .factum-header{background:#ffffffa6}
.factum-header{-webkit-backdrop-filter:blur(9px) saturate(115%);backdrop-filter:blur(9px) saturate(115%)}
.desktop-nav{gap:22px}.sculpture-link{position:relative;display:grid;place-items:center;width:68px;height:66px;isolation:isolate;color:var(--icon-color);border-radius:16px}.sculpture-link:focus-visible{outline:2px solid var(--icon-color);outline-offset:2px}.desktop-nav .sculpture-link.nav-active::after{left:28px;right:28px;bottom:0;height:3px;border-radius:3px;background:var(--icon-color)}.nav-tooltip{position:absolute;top:calc(100% + 9px);left:50%;transform:translateX(-50%);opacity:0;visibility:hidden;pointer-events:none;background:#0a172bf0;border:1px solid #d6bb8140;border-radius:10px;color:#f1e4cb;padding:9px 13px;font-size:11px;white-space:nowrap;z-index:5}.sculpture-link:hover .nav-tooltip,.sculpture-link:focus-visible .nav-tooltip{opacity:1;visibility:visible}
@media (max-width: 1100px) {
  .desktop-nav { gap: 7px; }
  .sculpture-link { width: 58px; }
}

.factum-header { position: sticky; top: 0; z-index: 60; isolation: isolate; }
.mobile-nav-collapse {
  position: absolute;
  inset: 100% 0 auto;
  box-shadow: 0 18px 28px #02081755;
  border-bottom: 1px solid #91a8d13b;
  border-radius: 0 0 18px 18px;
  overflow: hidden;
}
.mobile-nav {
  display: grid;
  gap: 2px;
  background: #081327;
  padding: 6px 14px calc(12px + env(safe-area-inset-bottom, 0px));
  max-height: calc(100vh - 74px);
  max-height: calc(100dvh - 74px - env(safe-area-inset-top, 0px));
  overflow-y: auto;
  overscroll-behavior: contain;
}
.mobile-nav .mobile-section {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 18px;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 5px 14px 5px 8px;
  border: 1px solid transparent;
  border-radius: 12px;
  color: #eef3ff;
  line-height: 1.45;
}
.mobile-section-icon { width: 40px; height: 40px; display: grid; place-content: center; }
.mobile-section-icon :deep(.sculpture-scene) { transform: scale(.72); }
.mobile-section-name { font-size: 14px; font-weight: 550; overflow-wrap: anywhere; }
.mobile-section > svg { justify-self: center; opacity: .52; }
.mobile-nav .mobile-section[aria-current] {
  background: linear-gradient(95deg, #e9bb6a20, #e9bb6a09);
  border-color: #e9bb6a50;
  color: #f7d59b;
}
.mobile-section[aria-current] > svg { opacity: 1; }
.mobile-nav .mobile-section:is(:hover, :focus-visible) { background-color: #8da8de20; }
.mobile-menu:focus-visible, .mobile-section:focus-visible { outline: 2px solid #d5ad6a; outline-offset: -2px; }
html.factum-light .mobile-nav .mobile-section { color: #263e5b; }
html.factum-light .factum-header .mobile-menu[aria-expanded="true"] { color: #775216; }
html.factum-light .mobile-nav .mobile-section[aria-current] { color: #775216; border-color: #bd8d45; }
.mobile-nav-enter-active, .mobile-nav-leave-active { transition: opacity .18s ease, transform .2s ease; }
.mobile-nav-enter-from, .mobile-nav-leave-to { opacity: 0; transform: translateY(-8px); }
.mobile-nav-leave-active { pointer-events: none; }
@media (min-width: 620px) {
  .mobile-nav { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; }
}
@media (min-width: 901px) and (hover: hover) {
  .mobile-nav-collapse { display: none; }
}
@media (max-width: 900px), (hover: none) {
  .factum-header { height: auto; padding-top: env(safe-area-inset-top, 0px); }
  .header-inner { height: auto; min-height: 70px; gap: 10px; padding-block: 12px; }
  .desktop-nav { display: none; }
  .mobile-menu { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; }
  .mobile-menu[aria-expanded="true"] { color: #dfb874; background: #d8b27314; }
  .header-actions { gap: 6px; }
}
.sign-in { position: relative; white-space: nowrap; }
@media (max-width: 480px) {
  .sign-in { justify-content: center; gap: 0; width: 36px; height: 36px; padding: 0; flex-shrink: 0; }
  .sign-in > svg { flex-shrink: 0; }
}
.sign-in.save-pulse { animation: factum-save-pulse .85s ease-out; }
.save-sparkle {
  position: absolute;
  right: -5px;
  top: -10px;
  font-size: 22px;
  color: #ffe2a2;
  pointer-events: none;
  text-shadow: 0 0 12px #efb44f;
  animation: factum-save-sparkle .85s ease-out both;
}
@keyframes factum-save-pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 #f4c46c00; }
  35% { transform: scale(1.06); box-shadow: 0 0 0 5px #f4c46c30, 0 0 22px #f4c46c45; }
  70% { transform: scale(1.01); box-shadow: 0 0 0 10px #f4c46c00; }
}
@keyframes factum-save-sparkle {
  0% { opacity: 0; transform: translateY(6px) scale(.4) rotate(-30deg); }
  35% { opacity: 1; transform: translateY(0) scale(1.15) rotate(10deg); }
  100% { opacity: 0; transform: translateY(-12px) scale(.65) rotate(35deg); }
}
@media (prefers-reduced-motion: reduce) {
  .mobile-nav-enter-active, .mobile-nav-leave-active { transition: none; }
}
</style>

<style>
.factum-save-flight, .factum-save-origin-glow {
  position: fixed; z-index: 2147483647; pointer-events: none;
  width: 22px; height: 22px; border-radius: 50%;
  background: radial-gradient(circle, #fffbe0 0%, #ffe8a0 22%, #f3bd51 45%, #e5a52c00 75%);
  box-shadow: 0 0 12px #ffd474, 0 0 28px #e8ac4dbb;
  will-change: transform, opacity;
}
.factum-save-flight::before, .factum-save-flight::after {
  content: ''; position: absolute; inset: 9px -7px; border-radius: 50%;
  background: #fff4c8; box-shadow: 0 0 8px #ffe4a1;
}
.factum-save-flight::after { transform: rotate(90deg); }
.factum-save-trail { width: 7px; height: 7px; }
.factum-save-trail::before, .factum-save-trail::after { display: none; }
.factum-save-origin-glow { width: 50px; height: 50px; background: radial-gradient(circle, #ffe8a055, #f3bd5100 70%); }
</style>
