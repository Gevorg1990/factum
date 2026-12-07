<script setup lang="ts">
import { ChevronDown, Heart } from 'lucide-vue-next'
import { armenianTime, donationAmount, type CmsDonation } from '~/shared/cmsDonations'

const props = defineProps<{ userId: string; count: number; latest: CmsDonation }>()
const entries = ref<CmsDonation[]>([])
const more = ref(true)
const loading = ref(false)
const loaded = ref(false)
const failed = ref(false)

async function loadHistory() {
  if (loading.value) return
  loading.value = true
  failed.value = false
  try {
    const result = await $fetch<{ items: CmsDonation[]; more: boolean }>('/api/admin/donations', {
      query: { userId: props.userId, before: entries.value.at(-1)?.id ?? props.latest.id },
    })
    entries.value = [...entries.value, ...result.items]
    more.value = result.more
    loaded.value = true
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

function onToggle(event: Event) {
  if ((event.currentTarget as HTMLDetailsElement).open && !loaded.value) void loadHistory()
}
</script>

<template>
  <component :is="count > 1 ? 'details' : 'section'" class="donations" @toggle="onToggle">
    <component :is="count > 1 ? 'summary' : 'div'" class="donation-heading">
      <span class="donation-icon"><Heart :size="16" aria-hidden="true" /></span>
      <div class="donation-copy">
        <strong>{{ count > 1 ? `${count} հաստատված հանգանակություն` : 'Հաստատված հանգանակություն' }}</strong>
        <time :datetime="latest.receivedAt">{{ armenianTime.format(new Date(latest.receivedAt)) }}</time>
      </div>
      <strong class="donation-amount">{{ donationAmount(latest.amountAmd) }}</strong>
      <ChevronDown v-if="count > 1" class="donation-chevron" :size="16" aria-hidden="true" />
    </component>
    <div v-if="count > 1" class="donation-history">
      <ul v-if="entries.length">
        <li v-for="entry in entries" :key="entry.id">
          <time :datetime="entry.receivedAt">{{ armenianTime.format(new Date(entry.receivedAt)) }}</time>
          <strong class="donation-amount">{{ donationAmount(entry.amountAmd) }}</strong>
        </li>
      </ul>
      <p v-if="loading" role="status">Հանգանակությունները բեռնվում են…</p>
      <p v-if="failed" role="alert">Չհաջողվեց բեռնել հանգանակությունները։</p>
      <button v-if="!loading && (failed || (loaded && more))" type="button" @click="loadHistory">
        {{ failed ? 'Կրկին փորձել' : 'Ցույց տալ ավելի վաղ հանգանակությունները' }}
      </button>
    </div>
  </component>
</template>

<style scoped>
.donations { margin: 0 16px 12px; border: 1px solid #304661; border-radius: 9px; background: #0b192c; color: #d9e5f5; font-size: 13px; }
.donation-heading { display: flex; align-items: center; gap: 10px; padding: 10px 12px; }
summary.donation-heading { cursor: pointer; list-style: none; }
summary.donation-heading::-webkit-details-marker { display: none; }
summary.donation-heading:hover { background: #172940; border-radius: 8px; }
.donation-icon { display: grid; flex: 0 0 32px; height: 32px; place-items: center; border: 1px solid #445466; border-radius: 8px; color: #e5cc9c; }
.donation-copy { min-width: 0; margin-inline-end: auto; }
.donation-copy strong { display: block; font-weight: 650; }
time { color: #a8bbd3; font-size: 12px; }
.donation-amount { color: #e5cc9c; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
.donation-chevron { flex-shrink: 0; color: #a8bbd3; }
.donations[open] .donation-chevron { transform: rotate(180deg); }
.donation-history { padding: 0 12px 10px; }
li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; padding: 7px 0; border-top: 1px solid #263d57; }
p, button { margin-top: 8px; }
button { padding: 5px 8px; border: 1px solid #3e5571; border-radius: 7px; background: #172b43; color: #e5cc9c; }
summary:focus-visible, button:focus-visible { outline: 2px solid #e1c188; outline-offset: 2px; }
@media (max-width: 400px) {
  .donation-heading { gap: 7px; padding: 9px; }
  .donation-icon { flex-basis: 26px; height: 26px; }
  .donation-copy strong { font-size: 12px; }
}
</style>
