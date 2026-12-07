<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { armenianTime, donationAmount, type CmsDonation, type CmsDonationSummary } from '~/shared/cmsDonations'

const props = defineProps<{ userId: string; count: number; latest?: CmsDonation }>()
const emit = defineEmits<{ recorded: [summary: CmsDonationSummary] }>()

const entries = ref<CmsDonation[]>([])
const more = ref(false)
const loading = ref(false)
const loaded = ref(false)
const saving = ref(false)
const error = ref('')
const saved = ref(false)
const amount = ref<number | string>('')
const receivedAt = ref('')
let requestId = ''
let submitted = ''

async function loadHistory(before?: string) {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    const result = await $fetch<{ items: CmsDonation[]; more: boolean }>('/api/admin/donations', {
      query: { userId: props.userId, before },
    })
    entries.value = before ? [...entries.value, ...result.items] : result.items
    more.value = result.more
    loaded.value = true
  } catch {
    error.value = 'Չհաջողվեց բեռնել հանգանակությունները։'
  } finally {
    loading.value = false
  }
}

function onToggle(event: Event) {
  if ((event.currentTarget as HTMLDetailsElement).open && props.latest && !loaded.value) void loadHistory()
}

async function save() {
  if (saving.value || loading.value) return
  const amountAmd = Number(amount.value)
  const date = `${receivedAt.value}:00+04:00`
  const payload = JSON.stringify([amountAmd, date])
  if (payload !== submitted) {
    requestId = crypto.randomUUID()
    submitted = payload
  }
  saving.value = true
  saved.value = false
  error.value = ''
  try {
    const summary = await $fetch<CmsDonationSummary>('/api/admin/donations', {
      method: 'POST',
      body: { id: requestId, userId: props.userId, amountAmd, receivedAt: date },
    })
    emit('recorded', summary)
    submitted = ''
    amount.value = ''
    receivedAt.value = ''
    saved.value = true
    await loadHistory()
  } catch {
    error.value = 'Չհաջողվեց գրանցել հանգանակությունը։ Ստուգիր գումարն ու ամսաթիվը։'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <details class="donations" :class="{ 'has-donations': latest }" @toggle="onToggle">
    <summary v-if="latest">
      {{ count }} հաստատված հանգանակություն · վերջինը {{ donationAmount(latest.amountAmd) }} · {{ armenianTime.format(new Date(latest.receivedAt)) }}
    </summary>
    <summary v-else class="add-donation"><Plus :size="14" aria-hidden="true" />Գրանցել հանգանակություն</summary>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="saved" role="status">Հանգանակությունը գրանցված է։</p>
    <ul v-if="entries.length">
      <li v-for="entry in entries" :key="entry.id">
        <strong>{{ donationAmount(entry.amountAmd) }}</strong>
        <time :datetime="entry.receivedAt">{{ armenianTime.format(new Date(entry.receivedAt)) }}</time>
      </li>
    </ul>
    <button v-if="more || (latest && !loaded && error)" type="button" :disabled="loading || saving" @click="loadHistory(entries.at(-1)?.id)">Բեռնել հանգանակությունները</button>
    <form @submit.prevent="save">
      <label>Գումարը (֏)<input v-model="amount" type="number" min="1" max="2147483647" step="1" required></label>
      <label>Ստացման օրը և ժամը (Երևան)<input v-model="receivedAt" type="datetime-local" required></label>
      <button type="submit" :disabled="saving || loading">Գրանցել հաստատված հանգանակությունը</button>
    </form>
  </details>
</template>

<style scoped>
.donations { margin: 0 16px 12px; padding: 9px 12px; border: 1px solid #304661; border-radius: 9px; background: #0b192c; color: #d9e5f5; font-size: 13px; }
.donations:not(.has-donations):not([open]) { padding: 0; border: 0; background: transparent; }
summary { cursor: pointer; font-weight: 650; }
.has-donations > summary { color: #e5cc9c; }
.add-donation { display: flex; align-items: center; gap: 5px; width: fit-content; max-width: 100%; padding: 4px 0; color: #a8bbd3; font-weight: 550; }
.add-donation:hover { color: #f0d8ad; }
form { display: flex; flex-wrap: wrap; align-items: end; gap: 8px; margin-top: 10px; }
label { display: grid; gap: 4px; max-width: 100%; }
input, button { max-width: 100%; padding: 6px 9px; border: 1px solid #3e5571; border-radius: 7px; }
input { background: #071426; color-scheme: dark; }
button { background: #172b43; color: #e5cc9c; cursor: pointer; }
button:disabled { opacity: .55; cursor: default; }
ul { margin-top: 8px; }
li { display: flex; flex-wrap: wrap; gap: 12px; padding: 3px 0; }
p { margin-top: 6px; }
summary:focus-visible, button:focus-visible, input:focus-visible { outline: 2px solid #e1c188; outline-offset: 2px; }
</style>
