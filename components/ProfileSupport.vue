<script setup lang="ts">
import { Crown, Heart, UserRound } from 'lucide-vue-next'
import {
  formatSupportAmount, formatSupportDate, SUPPORT_PREVIEW_LEADING_AMOUNT, supportPaymentUrl,
  type SupportCardDisplay, type SupportPreviewHistoryPage,
} from '~/shared/supportPreview'

const { user } = useAuth()
const { summary, loading, error, saving, displayError, saveDisplay } = useSupportPreview()
const previewEnabled = !supportPaymentUrl(useRuntimeConfig().public.donationUrl)
const requestedPage = ref(1)
const history = shallowRef<SupportPreviewHistoryPage>()
const historyLoading = ref(false)
const historyError = ref(false)
const photoUnavailable = ref(false)
const avatarRevision = useState('profile-avatar-revision', () => 0)
const avatarUrl = computed(() => `/api/account/avatar?v=${avatarRevision.value}`)
const total = computed(() => BigInt(summary.value?.total ?? '0'))
const showCrown = computed(() => total.value > SUPPORT_PREVIEW_LEADING_AMOUNT)
const name = computed(() => summary.value?.anonymous ? 'Անանուն աջակից' : user.value?.name)
const displayOptions: { value: SupportCardDisplay; label: string }[] = [
  { value: 'named', label: 'Իմ անունով' },
  { value: 'named-with-photo', label: 'Իմ անունով և նկարով' },
  { value: 'anonymous', label: 'Անանուն' },
]

watch(() => user.value?.id, () => {
  photoUnavailable.value = false
  requestedPage.value = 1
  history.value = undefined
  historyError.value = false
})

watch([() => summary.value?.display, avatarRevision], () => { photoUnavailable.value = false })

watch([() => user.value?.id, () => summary.value?.count, requestedPage], async ([accountId, count, page], _, onCleanup) => {
  historyLoading.value = false
  if (!accountId || !count) return

  const request = new AbortController()
  onCleanup(() => request.abort())
  historyLoading.value = true
  historyError.value = false
  try {
    const result = await $fetch<SupportPreviewHistoryPage>('/api/account/support-preview', {
      query: { page }, signal: request.signal,
    })
    if (!request.signal.aborted) history.value = result
  } catch {
    if (!request.signal.aborted) historyError.value = true
  } finally {
    if (!request.signal.aborted) historyLoading.value = false
  }
}, { immediate: true })
</script>

<template>
  <section v-if="user" class="panel profile-support" aria-labelledby="profile-support-title">
    <div class="profile-support-header">
      <h2 id="profile-support-title"><Heart :size="21" aria-hidden="true" /> Իմ աջակցությունը</h2>
      <NuxtLink to="/support">Հանգանակության էջ</NuxtLink>
    </div>
    <p v-if="loading" role="status">Բեռնում ենք քո աջակցությունները…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <template v-else-if="summary?.count">
      <p class="profile-support-total"><strong>{{ formatSupportAmount(total) }}</strong> · {{ summary.count }} հանգանակություն</p>
      <article class="profile-support-card">
        <div class="profile-card-identity">
          <div class="profile-support-portrait" aria-hidden="true">
            <Crown v-if="showCrown" class="profile-support-crown" :size="24" />
            <div class="profile-support-avatar">
              <img v-if="summary.showPhoto && !photoUnavailable" :src="avatarUrl" alt="" width="54" height="54" @error="photoUnavailable = true" />
              <UserRound v-else :size="27" />
            </div>
          </div>
          <div>
            <h3>{{ name }}</h3>
            <p>{{ formatSupportAmount(total) }} · {{ summary.count }} հանգանակություն</p>
            <p v-if="summary.display === 'named-with-photo' && photoUnavailable">Անունը երևում է։ Նկարը կհայտնվի, երբ ավելացնես պրոֆիլի նկար։</p>
          </div>
        </div>
        <div v-if="previewEnabled" class="profile-card-settings">
          <div class="profile-card-display" role="group" aria-label="Քարտի ցուցադրում" :aria-busy="saving">
            <button
              v-for="option in displayOptions"
              :key="option.value"
              type="button"
              :aria-pressed="summary.display === option.value"
              :aria-disabled="saving"
              @click="summary.display !== option.value && saveDisplay(option.value)"
            >{{ option.label }}</button>
          </div>
          <p v-if="displayError" class="profile-card-display-error" role="alert">{{ displayError }}</p>
        </div>
      </article>
      <section class="profile-support-history" aria-labelledby="profile-support-history-title" :aria-busy="historyLoading">
        <h3 id="profile-support-history-title">Իմ հանգանակությունները</h3>
        <p v-if="historyLoading && !history" role="status">Բեռնում ենք հանգանակությունների ցանկը…</p>
        <p v-if="historyError" role="alert">Չհաջողվեց բեռնել հանգանակությունների ցանկը։</p>
        <template v-if="history">
          <nav v-if="history.pageCount > 1" class="profile-history-pages" aria-label="Իմ հանգանակությունների էջերը">
            <button type="button" :disabled="historyLoading || history.page === 1" @click="requestedPage = history.page - 1">Նախորդ</button>
            <span aria-live="polite">Էջ {{ history.page }} / {{ history.pageCount }}</span>
            <button type="button" :disabled="historyLoading || history.page === history.pageCount" @click="requestedPage = history.page + 1">Հաջորդ</button>
          </nav>
          <ul class="profile-history-list">
            <li v-for="item in history.items" :key="item.id" class="profile-history-card">
              <Heart :size="20" aria-hidden="true" />
              <div>
                <strong>{{ formatSupportAmount(item.amount) }}</strong>
                <p>{{ item.anonymous ? 'Անանուն' : 'Իմ անունով' }}</p>
              </div>
              <time :datetime="item.date">{{ formatSupportDate(item.date) }}</time>
            </li>
          </ul>
        </template>
      </section>
    </template>
    <p v-else>Դեռ հանգանակություն չես կատարել։</p>
  </section>
</template>

<style scoped>
.profile-support { margin-bottom: 28px; padding: clamp(14px, 3vw, 24px); }
.profile-support-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; }
.profile-support h2 { display: flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 800; }
.profile-support h2 svg { flex: none; }
.profile-support :is(a, button, h2 svg, strong) { color: var(--profile-support-gold, #ffcf79); }
.profile-support :is(a, button) {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  padding-inline: 8px;
  border-radius: 8px;
  text-decoration: underline;
  text-underline-offset: 4px;
  font-size: 13px;
}
.profile-support :is(a, button):focus-visible {
  outline: 2px solid var(--profile-support-gold, #ffcf79);
  outline-offset: 2px;
}
@media (hover: hover) and (pointer: fine) {
  .profile-support :is(a, button):hover:not(:disabled) {
    background: var(--profile-support-hover, #ffcf7920);
    color: var(--profile-support-hover-ink, #ffe5ad);
    filter: none;
  }
  .profile-support :is(a, button):not(:focus-visible):hover:not(:disabled) { outline: none; }
}
.profile-support > p { margin: 6px 0 0; font-size: 14px; }
.profile-support-total strong { font-size: 21px; overflow-wrap: anywhere; }
.profile-support-card {
  display: flex;
  width: min(100%, 920px);
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 24px;
  margin-top: 8px;
  padding: 28px clamp(12px, 3vw, 20px) 18px;
  border: 1px solid var(--profile-support-gold, #ffcf79);
  border-radius: 14px;
  background: #0e2138;
  color: #f5f4f1;
  overflow-wrap: anywhere;
}
.profile-card-identity {
  display: flex;
  flex: 1 1 200px;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.profile-support-card h3 { font-weight: 750; }
.profile-support-card p { color: #ffcf79; font-size: 13px; }
.profile-card-settings {
  flex: 0 1 auto;
  max-width: 100%;
  min-width: 0;
  margin-inline-start: auto;
}
.profile-card-display {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}
.profile-support .profile-card-display button {
  justify-content: center;
  padding: 5px 10px;
  border: 1px solid #b99e716e;
  color: #ffe2a6;
  font-weight: 750;
  text-align: center;
  text-decoration: none;
  white-space: nowrap;
}
.profile-support .profile-card-display button[aria-pressed="true"] {
  border-color: #ffcf79;
  background: #ffcf79;
  color: #1f1720;
}
.profile-support .profile-card-display button:focus-visible {
  outline-color: currentColor;
  outline-offset: -4px;
}
.profile-support .profile-card-display button[aria-disabled="true"] { opacity: .7; cursor: wait; }
.profile-support-card .profile-card-display-error { margin-top: 6px; color: #ffe1a8; }
.profile-support-portrait { position: relative; }
.profile-support-avatar {
  display: grid;
  width: 64px;
  height: 64px;
  place-items: center;
  padding: 3px;
  border: 2px solid #c5a571;
  border-radius: 50%;
  background: #243650;
  color: #c0ccdc;
}
.profile-support-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.profile-support-crown { position: absolute; bottom: calc(100% - 3px); left: 50%; transform: translateX(-50%); color: #ffcf79; fill: #ad6d23; }
.profile-support-history { margin-top: 18px; }
.profile-support-history h3 { font-size: 16px; font-weight: 800; }
.profile-support-history > p { margin-top: 8px; font-size: 13px; }
.profile-history-pages { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 13px; }
.profile-history-pages button:disabled { opacity: .5; }
.profile-history-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 235px), 1fr));
  gap: 10px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.profile-history-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 12px;
  border: 1px solid #9aaec235;
  border-radius: 12px;
  background: var(--profile-history-surface, #0e2035);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.profile-history-card svg { flex: none; color: var(--profile-support-gold, #ffcf79); }
.profile-history-card div { flex: 1 1 auto; min-width: 0; }
.profile-history-card strong { font-size: 16px; }
.profile-history-card time { color: var(--profile-history-muted, #c9d4e4); }
:global(html.factum-light) .profile-support {
  --profile-support-gold: #885918;
  --profile-support-hover: #8859181c;
  --profile-support-hover-ink: #633a0c;
  --profile-history-surface: #ffffffa8;
  --profile-history-muted: #405b79;
}
</style>
