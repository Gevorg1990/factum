<script setup lang="ts">
import { ArrowUpRight, BookOpen, BookOpenText, BrainCircuit, Crown, Gamepad2, Heart, Images, Server, UserRound, UsersRound } from 'lucide-vue-next'

import { formatSupportAmount as formatAmount, formatSupportDate, SUPPORT_PREVIEW_LEADING_AMOUNT, supportPaymentUrl } from '~/shared/supportPreview'

const config = useRuntimeConfig()
const { user } = useAuth()
const { summary, loading: supportLoading, saving: supportSaving, error: supportError, save: saveSupport } = useSupportPreview()
const donationUrl = computed(() => supportPaymentUrl(config.public.donationUrl))

const amounts = [1000, 2000, 5000, 10000, 20000] as const
const selected = ref<number | 'custom'>(5000)
const customAmount = ref('')
const customInput = ref<HTMLInputElement | null>(null)
const amount = computed(() => {
  if (selected.value !== 'custom') return selected.value
  if (!/^\d+$/.test(customAmount.value)) return null
  const value = Number(customAmount.value)
  return Number.isSafeInteger(value) && value > 0 ? value : null
})

type PreviewStep = 'choose' | 'review' | 'complete'
const previewStep = ref<PreviewStep>('choose')
const previewHeading = ref<HTMLElement | null>(null)
const donorMode = ref<'anonymous' | 'account'>('anonymous')
const includePhoto = ref(false)
const photoUnavailable = ref(false)
const donorAvatarUrl = '/api/account/avatar'
const donor = computed(() => donorMode.value === 'account' ? user.value : null)

type SupporterPreview = {
  id: string
  name: string
  amount: bigint
  date: string
  portrait?: string
  showPhoto?: boolean
  donationCount?: number
}
const exampleFirstNames = ['Սոնա', 'Հայկ', 'Մանե', 'Արամ', 'Լուսինե', 'Տիգրան', 'Աննա', 'Վահե', 'Մարիամ', 'Սևակ']
const exampleLastNames = ['Գրիգորյան', 'Սարգսյան', 'Հակոբյան', 'Դավթյան', 'Մանուկյան', 'Մարտիրոսյան', 'Ավետիսյան', 'Բաղդասարյան', 'Խաչատրյան']
const exampleSupporters: SupporterPreview[] = [
  { id: 'example-1', name: 'Դավիթ Մկրտչյան', amount: SUPPORT_PREVIEW_LEADING_AMOUNT, date: '2026-11-24', portrait: '0% 0%' },
  { id: 'example-2', name: 'Անի Կարապետյան', amount: BigInt(20000), date: '2026-11-22', portrait: '100% 0%' },
  { id: 'example-3', name: 'Արմեն Սահակյան', amount: BigInt(10000), date: '2026-11-19', portrait: '0% 100%' },
  { id: 'example-4', name: 'Լիլիթ Հարությունյան', amount: BigInt(5000), date: '2026-11-16', portrait: '100% 100%' },
  { id: 'example-5', name: 'Անանուն աջակից', amount: BigInt(3000), date: '2026-11-12' },
  { id: 'example-6', name: 'Մարի Հովհաննիսյան', amount: BigInt(2500), date: '2026-11-11' },
  { id: 'example-7', name: 'Արթուր Պետրոսյան', amount: BigInt(2000), date: '2026-11-08' },
  { id: 'example-8', name: 'Անանուն աջակից', amount: BigInt(1500), date: '2026-11-06' },
  { id: 'example-9', name: 'Նարե Մելքոնյան', amount: BigInt(1000), date: '2026-11-04' },
  { id: 'example-10', name: 'Անանուն աջակից', amount: BigInt(750), date: '2026-11-02' },
  ...Array.from({ length: 90 }, (_, index) => ({
    id: `example-${index + 11}`,
    name: index % 5 === 0
      ? 'Անանուն աջակից'
      : `${exampleFirstNames[index % exampleFirstNames.length]} ${exampleLastNames[Math.floor(index / exampleFirstNames.length)]}`,
    amount: BigInt(725 - Math.floor(index / 9) * 25),
    date: new Date(Date.UTC(2026, 10, 1 - index)).toISOString().slice(0, 10),
  })),
]
const savedPhotoUnavailable = ref(false)
const pinOwnCard = ref(false)
const showSupporterPages = ref(false)
const initialSupporterLimit = 5
const supporterRowsPerPage = 3
const supporterColumns = ref(5)
const supportersPerPage = computed(() => supporterRowsPerPage * supporterColumns.value)
const supporterPage = ref(1)
const personalDonationCount = computed(() => summary.value?.count ?? 0)
const personalDonationTotal = computed(() => BigInt(summary.value?.total ?? '0'))

const ownSupporter = computed<SupporterPreview | undefined>(() => {
  const saved = summary.value
  if (!saved?.count || !saved.date || !user.value) return
  return {
    id: 'my-support',
    name: saved.anonymous ? 'Անանուն աջակից' : user.value.name,
    amount: personalDonationTotal.value,
    date: saved.date,
    showPhoto: saved.showPhoto && !savedPhotoUnavailable.value,
    donationCount: saved.count,
  }
})

const supporterPreviews = computed(() => {
  const supporters = [...exampleSupporters]
  if (ownSupporter.value) supporters.push(ownSupporter.value)
  return supporters.sort((a, b) => a.amount === b.amount ? 0 : a.amount > b.amount ? -1 : 1)
})

const leadingSupporterId = computed(() => supporterPreviews.value[0]?.id)
const supporterPageCount = computed(() => Math.ceil(supporterPreviews.value.length / supportersPerPage.value))
const canFindOwnCard = computed(() => {
  const own = ownSupporter.value
  return Boolean(own && !supporterPreviews.value.slice(0, initialSupporterLimit).some(supporter => supporter.id === own.id))
})

function toggleSupporterPages() {
  showSupporterPages.value = !showSupporterPages.value
  supporterPage.value = 1
}

function toggleOwnSupporter() {
  pinOwnCard.value = !pinOwnCard.value
  supporterPage.value = 1
}

const visibleSupporters = computed(() => {
  const own = ownSupporter.value
  const ordered = pinOwnCard.value && own
    ? [own, ...supporterPreviews.value.filter(supporter => supporter.id !== own.id)]
    : supporterPreviews.value
  if (!showSupporterPages.value) return ordered.slice(0, initialSupporterLimit)
  const pageSize = supportersPerPage.value
  const offset = (supporterPage.value - 1) * pageSize
  return ordered.slice(offset, offset + pageSize)
})

let stopWatchingSupporterLayout: (() => void) | undefined
onMounted(() => {
  // Match the supporter grid's CSS breakpoints.
  const mobile = window.matchMedia('(max-width: 600px)')
  const tablet = window.matchMedia('(max-width: 860px)')
  function updateSupporterColumns() {
    supporterColumns.value = mobile.matches ? 2 : tablet.matches ? 3 : 5
  }
  updateSupporterColumns()
  mobile.addEventListener('change', updateSupporterColumns)
  tablet.addEventListener('change', updateSupporterColumns)
  stopWatchingSupporterLayout = () => {
    mobile.removeEventListener('change', updateSupporterColumns)
    tablet.removeEventListener('change', updateSupporterColumns)
  }
})
onBeforeUnmount(() => stopWatchingSupporterLayout?.())

watch(supportersPerPage, (pageSize, previousPageSize) => {
  const previousOffset = (supporterPage.value - 1) * previousPageSize
  supporterPage.value = Math.floor(previousOffset / pageSize) + 1
})

watch(() => user.value?.id, () => {
  savedPhotoUnavailable.value = false
  previewStep.value = 'choose'
  pinOwnCard.value = false
  supporterPage.value = 1
})

watch(amount, () => {
  if (previewStep.value === 'complete') previewStep.value = 'choose'
})
watch([previewStep, donorMode], ([step, mode]) => {
  if (step === 'choose' || mode === 'anonymous') includePhoto.value = false
})
watch(includePhoto, () => { photoUnavailable.value = false })

async function showDonationPreview(step: Exclude<PreviewStep, 'choose'>) {
  const selectedAmount = amount.value
  if (donationUrl.value || !selectedAmount) return
  if (step === 'complete' && previewStep.value !== 'review') return
  if (step === 'review') {
    const saved = summary.value
    donorMode.value = saved?.count && !saved.anonymous ? 'account' : 'anonymous'
    includePhoto.value = donorMode.value === 'account' && Boolean(saved?.showPhoto)
    photoUnavailable.value = false
  }
  if (step === 'complete') {
    const saved = await saveSupport({
      amount: selectedAmount,
      anonymous: !donor.value,
      showPhoto: Boolean(donor.value && includePhoto.value),
    })
    if (!saved) return
    pinOwnCard.value = canFindOwnCard.value
    supporterPage.value = 1
    savedPhotoUnavailable.value = false
  }
  previewStep.value = step
  await nextTick()
  previewHeading.value?.focus()
}

async function focusCustomAmount() {
  await nextTick()
  customInput.value?.focus()
}

const featuredFundingAreas = [
  { icon: BookOpen, label: 'Նոր հոդվածներ', title: 'Հայերեն բովանդակություն', text: 'Նոր հոդվածներ և հանրագիտարանային նյութեր։' },
  { icon: BrainCircuit, label: 'AI գործիքներ', title: 'Արհեստական բանականություն', text: 'Ուսուցման և նյութերի որոնման խելացի գործիքների զարգացում։' },
  { icon: Server, label: 'Կայքի զարգացում', title: 'Կայքի սպասարկում', text: 'Սերվերների, տվյալների բազայի և կայքի տեխնիկական սպասարկում։' },
  { icon: Gamepad2, label: 'Կրթական խաղեր', title: 'Կրթական խաղեր', text: 'Նոր խաղեր և ինտերակտիվ գիտելիքի ստուգումներ։' },
]

const fundingAreas = [
  ...featuredFundingAreas,
  { icon: BookOpenText, title: 'Նոր գրքեր գրադարանում', text: 'Թվային գրադարանի համալրում նոր գրքերով՝ անվճար ընթերցանության համար։' },
  { icon: Images, title: 'Պատկերասրահի նոր նկարներ', text: 'Նոր արվեստի գործեր՝ հայերեն նկարագրություններով։' },
]

useSeoMeta({
  title: 'Աջակցիր COGNITIO-ի զարգացմանը',
  description: 'Աջակցիր հայերեն անվճար կրթական նյութերի ստեղծմանն ու COGNITIO-ի զարգացմանը։',
})
</script>

<template>
  <main class="support-page cosmic-page">
    <div class="home-cosmic-backdrop" aria-hidden="true"><HomeCosmicMotion /></div>
    <div class="support-wrap">
      <section class="support-hero" aria-labelledby="support-title">
        <div class="support-intro">
          <h1 id="support-title"><span class="support-title-accent">Աջակցիր</span> COGNITIO-ի <span class="support-title-end">զարգացմանը</span></h1>
          <p>Քո աջակցությամբ կստեղծենք նոր հայերեն կրթական նյութեր, կզարգացնենք կայքի գործիքներն ու խաղերը և դրանք անվճար հասանելի կպահենք բոլորի համար։</p>
          <ul class="support-topics">
            <li v-for="area in featuredFundingAreas" :key="area.label">
              <component :is="area.icon" :size="24" aria-hidden="true" />
              {{ area.label }}
            </li>
          </ul>
        </div>
      </section>

      <section class="donation-card" aria-labelledby="donation-heading">
        <h2 id="donation-heading">Ընտրիր աջակցության չափը</h2>
        <fieldset class="donation-amounts" aria-labelledby="donation-heading" :disabled="supportSaving">
          <label v-for="preset in amounts" :key="preset" class="amount-option">
            <input v-model="selected" type="radio" name="support-amount" :value="preset" />
            <span>{{ formatAmount(preset) }}</span>
          </label>
          <label class="amount-option">
            <input v-model="selected" type="radio" name="support-amount" value="custom" @change="focusCustomAmount" />
            <span>Այլ գումար</span>
          </label>
        </fieldset>
        <div v-if="selected === 'custom'" class="custom-amount">
          <label for="custom-support-amount">Գումարը՝ դրամով</label>
          <input
            id="custom-support-amount"
            ref="customInput"
            v-model.trim="customAmount"
            :disabled="supportSaving"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Օրինակ՝ 7500"
            :aria-invalid="customAmount !== '' && amount === null"
            :aria-describedby="customAmount !== '' && amount === null ? 'support-amount-error' : undefined"
          />
          <p v-if="customAmount !== '' && amount === null" id="support-amount-error" class="amount-error">Գրիր զրոյից մեծ ամբողջ թիվ՝ միայն թվանշաններով։</p>
        </div>
        <template v-if="donationUrl">
          <a v-if="amount" class="donate-link" :href="donationUrl" rel="noreferrer">
            <Heart :size="19" fill="currentColor" aria-hidden="true" />
            Աջակցել {{ formatAmount(amount) }}
            <ArrowUpRight :size="17" aria-hidden="true" />
          </a>
          <button v-else class="donate-link" type="button" disabled>Աջակցել</button>
          <p class="donation-note">Նվիրատվության գումարը մուտքագրիր վճարման էջում։</p>
        </template>
        <template v-else-if="previewStep === 'choose'">
          <button
            class="donate-link"
            type="button"
            :disabled="!amount || supportLoading"
            aria-describedby="donation-preview-note"
            @click="showDonationPreview('review')"
          >
            <Heart :size="19" fill="currentColor" aria-hidden="true" />
            {{ amount ? `Շարունակել՝ ${formatAmount(amount)}` : 'Շարունակել' }}
          </button>
          <p id="donation-preview-note" class="donation-note">Գումար չի գանձվում։</p>
        </template>
        <section v-else class="donation-preview" aria-labelledby="donation-preview-heading">
          <h3 id="donation-preview-heading" ref="previewHeading" tabindex="-1">
            {{ previewStep === 'review' ? 'Հաստատիր հանգանակության գումարը' : 'Հանգանակությունը գրանցվեց' }}
          </h3>
          <p v-if="amount" class="donation-preview-amount">{{ formatAmount(amount) }}</p>
          <p v-else class="donation-note">Շարունակելու համար նշիր հանգանակության գումարը։</p>
          <fieldset v-if="previewStep === 'review' && user" class="donor-options" :disabled="supportSaving">
            <legend>Ինչպե՞ս է նշվելու քո աջակցությունը</legend>
            <label>
              <input v-model="donorMode" type="radio" name="support-donor" value="anonymous" />
              Անանուն
            </label>
            <label>
              <input v-model="donorMode" type="radio" name="support-donor" value="account" />
              Իմ անունով
            </label>
            <label v-if="donor">
              <input v-model="includePhoto" type="checkbox" />
              Ներառել պրոֆիլի նկարը
            </label>
          </fieldset>
          <div v-if="donor" class="donor-summary">
            <div v-if="includePhoto && !photoUnavailable" class="supporter-avatar">
              <img
                :src="donorAvatarUrl"
                alt="Պրոֆիլի նկար"
                width="54"
                height="54"
                @error="photoUnavailable = true"
              />
            </div>
            <dl>
              <div><dt>Անուն</dt><dd>{{ donor.name }}</dd></div>
            </dl>
            <p v-if="includePhoto && photoUnavailable" class="donation-note">Պրոֆիլի նկարը հասանելի չէ։</p>
          </div>
          <p v-else-if="previewStep === 'complete'" class="donation-note">Աջակցության ձևը՝ անանուն։</p>
          <template v-if="previewStep === 'review'">
            <p class="donation-note">Գումար չի գանձվում։</p>
            <p v-if="supportError" class="amount-error" role="alert">{{ supportError }}</p>
            <button class="donate-link" type="button" :disabled="!amount || !user || supportLoading || supportSaving" @click="showDonationPreview('complete')">
              {{ supportSaving ? 'Պահպանվում է…' : 'Հաստատել հանգանակությունը' }}
            </button>
          </template>
          <template v-else>
            <p class="donation-note">Շնորհակալություն։ Գումար չի գանձվել։</p>
            <dl class="personal-donation-total">
              <dt>Քո ընդհանուր աջակցությունը</dt>
              <dd><strong>{{ formatAmount(personalDonationTotal) }}</strong> · {{ personalDonationCount }} հանգանակություն</dd>
            </dl>
          </template>
        </section>
      </section>

      <section class="support-section" aria-labelledby="supporters-heading">
        <h2 id="supporters-heading" tabindex="-1"><UsersRound :size="27" aria-hidden="true" /> Մեր աջակիցները</h2>
        <template v-if="!donationUrl">
          <div class="supporters-preview-actions">
            <button
              v-if="supporterPreviews.length > initialSupporterLimit"
              class="supporter-list-toggle"
              type="button"
              :aria-expanded="showSupporterPages"
              aria-controls="supporter-preview-list"
              @click="toggleSupporterPages"
            >{{ showSupporterPages ? `Ցույց տալ առաջին ${initialSupporterLimit}-ը` : `Բոլոր աջակիցները (${supporterPreviews.length})` }}</button>
            <button
              v-if="canFindOwnCard"
              class="supporter-find-link"
              type="button"
              :aria-pressed="pinOwnCard"
              @click="toggleOwnSupporter"
            >Գտնել իմ քարտը</button>
          </div>
          <nav v-if="showSupporterPages && supporterPageCount > 1" class="supporter-pagination" aria-label="Աջակիցների ցանկի էջերը">
            <button class="supporter-list-toggle" type="button" :disabled="supporterPage === 1" @click="supporterPage--">Նախորդ</button>
            <span aria-live="polite">Էջ {{ supporterPage }} / {{ supporterPageCount }}</span>
            <button class="supporter-list-toggle" type="button" :disabled="supporterPage === supporterPageCount" @click="supporterPage++">Հաջորդ</button>
          </nav>
          <ul id="supporter-preview-list" class="supporter-grid" :class="{ 'has-completed': ownSupporter }">
            <li
              v-for="supporter in visibleSupporters"
              :key="supporter.id"
              class="supporter-card"
              :class="{
                'is-featured': supporter.id === leadingSupporterId,
                'is-pinned': pinOwnCard && supporter.id === ownSupporter?.id,
              }"
            >
              <div class="supporter-card-portrait-frame" aria-hidden="true">
                <Crown v-if="supporter.id === leadingSupporterId" class="supporter-crown" :size="25" />
                <div class="supporter-avatar">
                  <img
                    v-if="supporter.showPhoto"
                    :src="donorAvatarUrl"
                    width="54"
                    height="54"
                    alt=""
                    @error="savedPhotoUnavailable = true"
                  />
                  <span
                    v-else-if="supporter.portrait"
                    class="supporter-card-portrait"
                    :style="{ backgroundPosition: supporter.portrait }"
                  />
                  <UserRound v-else :size="29" />
                </div>
              </div>
              <h3>{{ supporter.name }}</h3>
              <p v-if="(supporter.donationCount ?? 0) > 1" class="supporter-card-count">{{ supporter.donationCount }} հանգանակություն</p>
              <strong class="supporter-card-amount">{{ formatAmount(supporter.amount) }}</strong>
              <time :datetime="supporter.date">{{ formatSupportDate(supporter.date) }}</time>
              <p v-if="supporter.id === ownSupporter?.id" class="supporter-card-personal">Քո աջակցությունը</p>
            </li>
          </ul>
        </template>
        <p v-else class="supporters-empty">Հրապարակված աջակիցների ցանկը դեռ հասանելի չէ։</p>
      </section>

      <section class="support-section" aria-labelledby="support-details-heading">
        <h2 id="support-details-heading">Ինչի՞ համար կօգտագործվի քո աջակցությունը</h2>
        <ManagedPage page-key="support" />
        <ul class="funding-grid">
          <li v-for="area in fundingAreas" :key="area.title" class="funding-card">
            <component :is="area.icon" :size="32" aria-hidden="true" />
            <h3>{{ area.title }}</h3>
            <p>{{ area.text }}</p>
          </li>
        </ul>
      </section>

      <section class="support-section support-thanks" aria-labelledby="thanks-heading">
        <h2 id="thanks-heading">Յուրաքանչյուր աջակցություն կարևոր է</h2>
        <p>Շնորհակալություն, որ նպաստում ես հայերեն կրթական նյութերի զարգացմանը։</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.support-page {
  --support-ink: #f5f4f1;
  --support-muted: #c9d4e4;
  --support-gold: #ffcf79;
  --support-line: #334d6b;
  --support-page-muted: var(--support-muted);
  --support-page-gold: var(--support-gold);
  color-scheme: dark;
  color: var(--support-ink);
}
:global(html.factum-light) .support-page {
  --support-page-muted: #405b79;
  --support-page-gold: #885918;
  color-scheme: light;
}
:global(html.factum-light) .support-intro :is(h1, p) { text-shadow: none; }
.support-wrap {
  width: min(1200px, calc(100% - 48px));
  margin-inline: auto;
  padding-bottom: clamp(32px, 6vw, 68px);
}
.support-hero {
  display: grid;
  align-items: center;
  min-height: 350px;
}
.support-intro { max-width: 690px; width: 57%; padding: 36px 0 30px; }
.support-intro h1 {
  margin: 0;
  font-size: clamp(28px, 4.15vw, 54px);
  font-weight: 850;
  letter-spacing: -.035em;
  line-height: 1.15;
  text-shadow: 0 2px 20px #030d1e;
}
.support-title-accent { color: var(--support-page-gold); }
.support-title-end { display: block; }
.support-intro p {
  max-width: 52ch;
  margin-top: 14px;
  color: var(--support-page-muted);
  font-size: clamp(14px, 1.65vw, 17px);
  line-height: 1.65;
  text-shadow: 0 2px 8px #030d1e;
}
.support-topics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  width: min(100%, 580px);
  margin-top: 20px;
  padding: 0;
  list-style: none;
}
.support-topics li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding-inline: 7px;
  font-size: clamp(10px, 1.15vw, 13px);
  font-weight: 650;
  text-align: center;
}
.support-topics li + li { border-inline-start: 1px solid #6d8db44d; }
.support-topics svg, .support-section > h2 svg { color: var(--support-page-gold); }
.funding-card svg { color: var(--support-gold); }
.donation-card {
  position: relative;
  margin-inline: auto;
  width: min(100%, 1040px);
  padding: clamp(16px, 2.5vw, 27px);
  border: 1px solid var(--support-line);
  border-radius: 20px;
  background: linear-gradient(145deg, #10253deb, #09192cf5);
  color-scheme: dark;
  color: var(--support-ink);
  box-shadow: 0 14px 48px #0004;
  text-align: center;
}
.donation-card h2, .support-section h2 {
  font-size: clamp(19px, 2.6vw, 29px);
  font-weight: 800;
  line-height: 1.32;
  text-wrap: balance;
}
.donation-amounts {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  min-width: 0;
  margin: 18px auto 0;
  padding: 0;
  border: 0;
}
.amount-option { position: relative; min-width: 0; }
.amount-option input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.amount-option span {
  display: grid;
  min-height: 48px;
  place-items: center;
  padding: 6px;
  border: 1px solid #57708a;
  border-radius: 10px;
  background: #14273c;
  font-size: clamp(13px, 1.6vw, 17px);
  font-weight: 750;
  cursor: pointer;
}
.amount-option:hover span { border-color: var(--support-gold); }
.amount-option input:checked + span {
  border-color: var(--support-gold);
  color: #fff1cf;
  background: linear-gradient(145deg, #483b2d, #322a29);
  box-shadow: inset 0 0 0 1px #ffcf7955, 0 0 14px #ffbd5844;
}
.amount-option input:focus-visible + span,
.support-page :is(a, button, input):focus-visible {
  outline: 2px solid var(--support-gold);
  outline-offset: 4px;
}
.custom-amount { display: grid; gap: 7px; width: min(100%, 300px); margin: 14px auto 0; }
.custom-amount label { font-size: 14px; }
.custom-amount input {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid #57708a;
  border-radius: 9px;
  color: var(--support-ink);
  background: #09192c;
}
.amount-error { color: #ffb7a6; font-size: 13px; }
.donate-link {
  display: flex;
  width: min(100%, 520px);
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin: 16px auto 0;
  padding: 8px 14px;
  border-radius: 11px;
  color: #1c130a;
  background: linear-gradient(#ffe0a1, #e8ad52);
  font-weight: 850;
}
.donate-link:hover:not(:disabled) { background: #ffe0a1; }
.donate-link:disabled { opacity: .78; cursor: not-allowed; }
.donation-note { margin-top: 8px; color: var(--support-muted); font-size: 13px; }
.donation-preview {
  width: min(100%, 520px);
  margin: 16px auto 0;
  padding: clamp(12px, 2.5vw, 20px);
  border: 1px solid var(--support-line);
  border-radius: 12px;
  background: #0b192b;
}
.donation-preview h3 { font-size: 16px; font-weight: 800; }
.donation-preview h3:focus-visible { outline: 2px solid var(--support-gold); outline-offset: 4px; }
.donation-preview-amount { margin-top: 6px; color: var(--support-gold); font-size: 22px; font-weight: 800; }
.donor-options {
  display: grid;
  gap: 6px;
  min-width: 0;
  margin-top: 14px;
  padding: 8px 12px 12px;
  border: 1px solid var(--support-line);
  border-radius: 10px;
  text-align: left;
}
.donor-options legend { padding-inline: 4px; font-size: 14px; font-weight: 750; }
.donor-options label { display: flex; min-height: 36px; align-items: center; gap: 9px; font-size: 13px; cursor: pointer; }
.donor-options input { flex: none; accent-color: var(--support-gold); }
.donor-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;
  margin-top: 12px;
  padding: 12px;
  border-radius: 10px;
  background: #17283c;
  text-align: left;
}
.donor-summary .supporter-avatar { border-color: var(--support-gold); }
.donor-summary dl { display: grid; flex: 1 1 180px; gap: 6px; min-width: 0; margin: 0; overflow-wrap: anywhere; }
.donor-summary dt { color: var(--support-muted); font-size: 11px; }
.donor-summary dd { margin: 0; font-size: 13px; font-weight: 750; }
.donor-summary p { flex-basis: 100%; margin-top: 0; }
.personal-donation-total {
  margin: 12px 0 0;
  padding: 10px;
  border: 1px solid var(--support-line);
  border-radius: 10px;
  color: var(--support-muted);
  font-size: 13px;
}
.personal-donation-total dd { margin: 4px 0 0; overflow-wrap: anywhere; }
.personal-donation-total strong { color: var(--support-gold); font-weight: 800; }
.support-section {
  position: relative;
  margin-top: 30px;
  padding-top: 20px;
  text-align: center;
}
.support-section::before {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--support-gold), transparent);
  content: '';
}
.support-section::after {
  position: absolute;
  top: -3px;
  left: calc(50% - 3px);
  width: 7px;
  height: 7px;
  transform: rotate(45deg);
  background: var(--support-gold);
  box-shadow: 0 0 12px 2px #ffca76aa;
  content: '';
}
.support-section h2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.supporters-empty, .supporter-card, .funding-card {
  border: 1px solid var(--support-line);
  border-radius: 14px;
  background: linear-gradient(145deg, #0e2138, #071629);
}
.supporters-preview-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0 12px;
  margin-top: 6px;
}
.supporter-list-toggle {
  min-height: 44px;
  padding: 4px 13px;
  border: 1px solid #a07b47;
  border-radius: 999px;
  color: var(--support-page-gold);
  font-size: 13px;
  font-weight: 700;
}
.supporter-list-toggle:hover:not(:disabled) { background: #ffcf7917; }
.supporter-list-toggle:disabled { opacity: .48; }
.supporter-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 12px;
  margin-top: 8px;
  color: var(--support-page-muted);
  font-size: 13px;
}
.supporter-find-link {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  padding-inline: 4px;
  color: var(--support-page-gold);
  font-size: 13px;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.supporter-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin: 19px 0 0;
  padding: 0;
  list-style: none;
}
.supporter-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 12px 8px;
  color: var(--support-ink);
  text-align: center;
}
.supporter-card.is-pinned { outline: 2px solid var(--support-gold); }
.supporter-card.is-featured {
  border-color: var(--support-gold);
  background: radial-gradient(ellipse at 50% 0%, #ffcf791d, transparent 63%), linear-gradient(145deg, #10233a, #09192c);
  box-shadow: inset 0 0 0 1px #ffcf7933, 0 0 16px #ffcf7940;
}
.supporter-card-portrait-frame { position: relative; flex: none; }
.supporter-crown {
  position: absolute;
  bottom: calc(100% - 3px);
  left: 50%;
  transform: translateX(-50%);
  color: var(--support-gold);
  fill: #ad6d23;
  filter: drop-shadow(0 0 7px #ffcf7990);
}
.supporter-avatar {
  display: grid;
  width: 64px;
  height: 64px;
  flex: none;
  place-items: center;
  overflow: hidden;
  padding: 3px;
  border: 2px solid #c5a571;
  border-radius: 50%;
  background: #243650;
  color: #c0ccdc;
}
.is-featured .supporter-avatar { border-color: var(--support-gold); }
.supporter-avatar img, .supporter-card-portrait {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}
.supporter-card-portrait {
  background-image: url('/images/optimized/supporter-portraits.webp');
  background-repeat: no-repeat;
  background-size: 200% 200%;
}
.supporter-card h3 {
  flex: 1;
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.supporter-card-amount {
  max-width: 100%;
  padding: 3px 12px;
  border: 1px solid #b49158;
  border-radius: 999px;
  background: #45351f7a;
  color: #ffe1a8;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.supporter-card-count { margin: 0; color: var(--support-muted); font-size: 12px; }
.supporter-card time { color: var(--support-muted); font-size: 11px; }
.supporter-grid.has-completed .supporter-card { padding-bottom: 27px; }
.supporter-card-personal {
  position: absolute;
  inset: auto 8px 6px;
  margin: 0;
  color: var(--support-gold);
  font-size: 11px;
}
.supporters-empty { margin-top: 14px; padding: 18px; color: var(--support-muted); font-size: 14px; }
.funding-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
  padding: 0;
  list-style: none;
}
.funding-card { color: var(--support-ink); display: grid; justify-items: center; align-content: start; gap: 8px; padding: 17px 13px; }
.funding-card h3 { font-size: 16px; font-weight: 800; line-height: 1.38; text-wrap: balance; }
.funding-card p, .support-thanks p { color: var(--support-muted); font-size: 14px; line-height: 1.6; }
.support-thanks p { margin-top: 8px; color: var(--support-page-muted); }
@media (max-width: 860px) {
  .support-hero { min-height: 310px; }
  .support-intro { width: 62%; }
  .donation-amounts, .supporter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .funding-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .support-wrap { width: calc(100% - 28px); }
  .support-hero { min-height: 0; padding-top: clamp(90px, 24vw, 140px); }
  .support-intro { width: 100%; padding: 0 0 19px; }
  .support-topics { margin-top: 15px; }
  .support-topics li { padding-inline: 3px; }
  .supporter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .support-section { margin-top: 24px; }
}
@media (max-width: 360px) {
  .funding-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
