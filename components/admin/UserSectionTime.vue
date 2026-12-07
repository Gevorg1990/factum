<script setup lang="ts">
import { presenceSections, type PresenceSection } from '~/shared/sitePresence'

const props = defineProps<{ userId: string }>()
const entries = ref<{ section: PresenceSection; seconds: number }[]>()
const pending = ref(false)
const failed = ref(false)

async function refresh() {
  if (pending.value) return
  pending.value = true
  failed.value = false
  try {
    const result = await $fetch<{ items: { section: PresenceSection; seconds: number }[] }>('/api/admin/user-section-time', {
      query: { userId: props.userId },
    })
    entries.value = result.items
  } catch {
    failed.value = true
  } finally {
    pending.value = false
  }
}

function onToggle(event: Event) {
  if ((event.currentTarget as HTMLDetailsElement).open) void refresh()
}

function duration(seconds: number) {
  if (seconds < 60) return seconds > 0 ? `${seconds} վրկ` : '1 վրկ-ից պակաս'
  const minutes = Math.floor(seconds / 60)
  return minutes >= 60 ? `${Math.floor(minutes / 60)} ժ ${minutes % 60} ր` : `${minutes} ր`
}
</script>

<template>
  <details class="section-time" @toggle="onToggle">
    <summary>Անցկացրած ժամանակը՝ ըստ բաժինների</summary>
    <p>Հաշվարկվում է ակտիվ ներդիրում անցկացրած ժամանակը։</p>
    <p v-if="pending" role="status">Տվյալները բեռնվում են…</p>
    <p v-else-if="failed" role="alert">Չհաջողվեց բեռնել տվյալները։</p>
    <p v-else-if="entries && !entries.length">Դեռ գրանցված ժամանակ չկա։</p>
    <dl v-else-if="entries?.length">
      <div v-for="entry in entries" :key="entry.section">
        <dt>{{ presenceSections[entry.section] ?? presenceSections.other }}</dt>
        <dd>{{ duration(entry.seconds) }}</dd>
      </div>
    </dl>
    <button v-if="entries || failed" type="button" :disabled="pending" @click="refresh">Թարմացնել տվյալները</button>
  </details>
</template>

<style scoped>
.section-time { margin: 0 16px 12px; padding: 9px 12px; border: 1px solid #304661; border-radius: 9px; background: #0b192c; color: #d9e5f5; font-size: 13px; }
summary { cursor: pointer; font-weight: 650; }
p { margin-top: 6px; color: #a8bbd3; }
dl { margin: 8px 0; max-width: 34rem; }
dl div { display: flex; justify-content: space-between; gap: 10px; padding: 5px 0; border-top: 1px solid #263d57; }
dd { flex-shrink: 0; color: #e5cc9c; font-weight: 650; }
button { margin-top: 6px; padding: 6px 9px; border: 1px solid #3e5571; border-radius: 7px; background: #172b43; color: #e5cc9c; }
summary:focus-visible, button:focus-visible { outline: 2px solid #e1c188; outline-offset: 2px; }
</style>
