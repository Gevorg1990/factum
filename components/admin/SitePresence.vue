<script setup lang="ts">
import { Activity } from 'lucide-vue-next'
import { presenceSections, presenceWindowSeconds, type PresenceSection } from '~/shared/sitePresence'

type PresenceSnapshot = { total: number; items: { userId: string; section: PresenceSection; user: { name: string } }[] }
const state = ref<PresenceSnapshot>()
const failed = ref(false)
let timer: number | undefined
let pending = false

async function refresh() {
  if (pending || document.visibilityState !== 'visible') return
  pending = true
  try {
    state.value = await $fetch<PresenceSnapshot>('/api/admin/presence', { timeout: 8_000, retry: 0 })
    failed.value = false
  } catch {
    failed.value = true
  } finally {
    pending = false
  }
}

onMounted(() => {
  void refresh()
  timer = window.setInterval(refresh, 15_000)
  document.addEventListener('visibilitychange', refresh)
})
onUnmounted(() => {
  window.clearInterval(timer)
  document.removeEventListener('visibilitychange', refresh)
})
</script>

<template>
  <section class="presence-panel" aria-labelledby="presence-heading">
    <header>
      <Activity :size="20" aria-hidden="true" />
      <h2 id="presence-heading">Հիմա կայքում <strong>{{ failed ? '–' : state?.total ?? '…' }}</strong></h2>
    </header>
    <p>Վերջին {{ presenceWindowSeconds }} վայրկյանում ակտիվ հաշիվները և նրանց դիտած բաժինները։</p>
    <p v-if="failed" role="status">Ակտիվության տվյալները ժամանակավորապես անհասանելի են։</p>
    <details v-else-if="state?.items.length">
      <summary>Տեսնել ըստ օգտատերերի <span v-if="state.total > state.items.length">({{ state.items.length }} ամենավերջին ակտիվները)</span></summary>
      <ul>
        <li v-for="item in state.items" :key="item.userId">
          <strong>{{ item.user.name }}</strong><span>{{ presenceSections[item.section] ?? presenceSections.other }}</span>
        </li>
      </ul>
    </details>
  </section>
</template>

<style scoped>
.presence-panel { margin: 0 0 20px; padding: 18px 20px; border: 1px solid #dce8df; border-radius: 13px; background: #f5faf6; color: #17392b; }
header, li { display: flex; align-items: center; gap: 10px; }
h2 { font-size: 16px; font-weight: 700; }
h2 strong { margin-inline-start: 6px; font-size: 21px; }
p { margin: 4px 0; color: #426456; font-size: 13px; }
summary { margin-top: 10px; cursor: pointer; font-size: 13px; font-weight: 650; }
ul { margin-top: 8px; }
li { flex-wrap: wrap; justify-content: space-between; padding: 6px 0; border-top: 1px solid #dce8df; font-size: 13px; }
li span { color: #426456; }
</style>
