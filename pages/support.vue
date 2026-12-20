<script setup lang="ts">
import { ArrowUpRight, BookOpen, BookOpenText, BrainCircuit, Gamepad2, Heart, Images, Server } from 'lucide-vue-next'

import { formatSupportAmount as formatAmount, supportPaymentUrl } from '~/shared/support'

const config = useRuntimeConfig()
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

      <section v-if="donationUrl" class="donation-card" aria-labelledby="donation-heading">
        <h2 id="donation-heading">Ընտրիր աջակցության չափը</h2>
        <fieldset class="donation-amounts" aria-labelledby="donation-heading">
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
            type="text"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Օրինակ՝ 7500"
            :aria-invalid="customAmount !== '' && amount === null"
            :aria-describedby="customAmount !== '' && amount === null ? 'support-amount-error' : undefined"
          />
          <p v-if="customAmount !== '' && amount === null" id="support-amount-error" class="amount-error">Գրիր զրոյից մեծ ամբողջ թիվ՝ միայն թվանշաններով։</p>
        </div>
        <a v-if="amount" class="donate-link" :href="donationUrl" rel="noreferrer">
          <Heart :size="19" fill="currentColor" aria-hidden="true" />
          Աջակցել {{ formatAmount(amount) }}
          <ArrowUpRight :size="17" aria-hidden="true" />
        </a>
        <button v-else class="donate-link" type="button" disabled>Աջակցել</button>
        <p class="donation-note">Նվիրատվության գումարը մուտքագրիր վճարման էջում։</p>
      </section>
      <section v-else class="donation-card" aria-labelledby="support-contact">
        <h2 id="support-contact">Ցանկանո՞ւմ ես աջակցել</h2>
        <p class="donation-note">Առցանց նվիրատվությունները դեռ հասանելի չեն։ Աջակցության հարցերով կարող ես գրել մեզ։</p>
        <NuxtLink class="donate-link" to="/contact">
          <Heart :size="19" aria-hidden="true" />
          Կապվել մեզ հետ
          <ArrowUpRight :size="17" aria-hidden="true" />
        </NuxtLink>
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
.funding-card {
  border: 1px solid var(--support-line);
  border-radius: 14px;
  background: linear-gradient(145deg, #0e2138, #071629);
}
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
  .donation-amounts { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .funding-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .support-wrap { width: calc(100% - 28px); }
  .support-hero { min-height: 0; padding-top: clamp(90px, 24vw, 140px); }
  .support-intro { width: 100%; padding: 0 0 19px; }
  .support-topics { margin-top: 15px; }
  .support-topics li { padding-inline: 3px; }
  .support-section { margin-top: 24px; }
}
@media (max-width: 360px) {
  .funding-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
