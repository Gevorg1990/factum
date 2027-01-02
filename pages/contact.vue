<script setup lang="ts">
import { BookOpenCheck, Check, Lightbulb, Mail, PenLine, UserRound } from 'lucide-vue-next'

const config = useRuntimeConfig()
const contactEmail = config.public.contactEmail.trim()
const mailto = /^[a-z\d._+-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(contactEmail)
  ? `mailto:${contactEmail}`
  : ''
const { user } = useAuth()
const email = ref(user.value?.email || '')
const website = ref('')
const sending = ref(false)
const owl = ref<{ prepareSound: () => void } | null>(null)
const notice = ref('')
const sent = ref<{subject:string;email:string}|null>(null)
const confirmation = ref<HTMLElement|null>(null)
const subjectInput = ref<HTMLInputElement|null>(null)
const messageInput = ref<HTMLTextAreaElement|null>(null)
const subject = ref('')
const message = ref('')
const messageLimit = 1000
const topics = [
  { title: 'Առաջարկ', description: 'Գաղափար նոր նյութի կամ գործառույթի համար։', icon: Lightbulb },
  { title: 'Սխալ նյութում', description: 'Նշիր նյութը և այն հատվածը, որն ուղղման կարիք ունի։', icon: BookOpenCheck },
  { title: 'Հաշվի տվյալներ', description: 'Հարց քո հաշվի կամ տվյալների վերաբերյալ։', icon: UserRound },
]

async function compose(topic='') {
  if(sending.value)return
  sent.value=null
  notice.value=''
  subject.value=topic
  await nextTick()
  const input=topic?messageInput.value:subjectInput.value
  input?.focus()
}

async function sendMessage() {
  if (sending.value || sent.value) return
  notice.value = ''
  sending.value = true
  owl.value?.prepareSound()
  try {
    const details={email:email.value.trim(),subject:subject.value.trim()}
    const result=await $fetch<{ok:boolean}>('/api/contact', {method:'POST', retry:0, body:{
      ...details, message:message.value.trim(), website:website.value,
    }})
    if(result?.ok!==true)throw new Error('Unconfirmed delivery')
    sent.value = details
    subject.value = ''
    message.value = ''
  } catch (e:any) {
    notice.value = e?.data?.data?.message || 'Չհաջողվեց հաստատել ուղարկումը։ Գրածդ պահպանվել է։ Փորձիր կրկին։'
  } finally { sending.value = false }
  if(sent.value){
    await nextTick()
    confirmation.value?.focus({preventScroll:true})
    confirmation.value?.scrollIntoView({block:'nearest',behavior:'instant'})
  }
}

useSeoMeta({
  title: 'Կապ մեզ հետ · COGNITIO',
  description: 'Գրիր COGNITIO-ի թիմին։ Առաջարկիր նոր թեմա, հայտնիր նյութում նկատած սխալի մասին կամ օգնություն խնդրիր հաշվի հետ կապված հարցով։',
})
</script>

<template>
  <main class="shell contact-page">
    <header class="panel contact-header">
      <div>
        <h1 class="heading">Կապ մեզ հետ</h1>
        <p class="muted">Առաջարկ ունե՞ս կամ նյութում սխա՞լ ես նկատել։ Գրիր մեզ։</p>
      </div>
      <a v-if="mailto" :href="mailto" class="contact-address gold">
        <Mail :size="18" aria-hidden="true" /> {{ contactEmail }}
      </a>
    </header>
    <div class="contact-layout">
      <section aria-labelledby="contact-topics" class="contact-topics">
        <h2 id="contact-topics">Ընտրիր թեման</h2>
        <button v-for="topic in topics" :key="topic.title" class="panel contact-topic" type="button"
          :disabled="sending" :aria-pressed="subject === topic.title" @click="compose(topic.title)">
          <component :is="topic.icon" :size="20" aria-hidden="true" />
          <span><strong>{{ topic.title }}</strong><small class="muted">{{ topic.description }}</small></span>
        </button>
      </section>
      <div class="letter-stage">
        <ContactOwl ref="owl" :sent="!!sent" />
        <section v-if="sent" ref="confirmation" class="panel contact-sent" tabindex="-1" aria-labelledby="sent-title" aria-describedby="sent-detail">
          <span class="sent-icon" aria-hidden="true"><Check :size="34" :stroke-width="2.6" /></span>
          <div role="status" aria-live="polite" aria-atomic="true">
            <h2 id="sent-title">Նամակդ հաջողությամբ ուղարկվեց</h2>
            <p id="sent-detail">Շնորհակալություն։ «{{ sent.subject }}» թեմայով նամակդ ուղարկվեց COGNITIO-ի թիմին։</p>
            <p class="muted">Մեր պատասխանը կստանաս <strong dir="ltr">{{ sent.email }}</strong> հասցեով։</p>
          </div>
          <button type="button" class="btn contact-button" @click="compose()">
            <PenLine :size="17" aria-hidden="true" /> Գրել նոր նամակ
          </button>
        </section>
        <form v-else class="panel contact-form" aria-labelledby="contact-form-title" aria-describedby="contact-instructions" :aria-busy="sending" @submit.prevent="sendMessage">
          <h2 id="contact-form-title">Գրիր նամակ</h2>
          <input v-model="website" type="text" name="website" tabindex="-1" aria-hidden="true" autocomplete="off" hidden>
          <div class="contact-field">
            <label for="contact-email">Քո էլ․ հասցեն</label>
            <input id="contact-email" v-model="email" name="email" class="input" type="email" autocomplete="email" placeholder="name@example.com" maxlength="254" :disabled="sending" required>
          </div>
          <div class="contact-field">
            <label for="contact-subject">Թեմա</label>
            <input id="contact-subject" ref="subjectInput" v-model="subject" name="subject" class="input" type="text" :disabled="sending" maxlength="100" required>
          </div>
          <div class="contact-field">
            <label for="contact-message">Հաղորդագրություն</label>
            <textarea
              id="contact-message"
              ref="messageInput"
              v-model="message"
              name="message"
              class="input"
              rows="6" :disabled="sending"
              :maxlength="messageLimit"
              aria-describedby="contact-message-length"
              required
            />
            <p id="contact-message-length" class="muted contact-help contact-count">{{ message.length }} / {{ messageLimit }} նիշ</p>
          </div>
          <div class="contact-actions">
            <button class="btn contact-button" type="submit" :disabled="sending || !email.trim() || !subject.trim() || !message.trim()">
              <Mail :size="18" aria-hidden="true" /> {{ sending ? 'Ուղարկվում է…' : 'Ուղարկել նամակը' }}
            </button>
            <p id="contact-instructions" class="contact-help" :class="{ muted: !notice, error: !!notice }" role="status">
              {{ notice || 'Պատասխանը կստանաս նշածդ էլ․ հասցեին։' }}
            </p>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>

<style scoped>
.contact-page { max-width: 1050px; padding-block: clamp(24px, 5vw, 52px); }
.contact-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: clamp(20px, 4vw, 36px);
}
.contact-header .heading { margin-bottom: 6px; }
.contact-address {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  overflow-wrap: anywhere;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.contact-address svg, .contact-topic > svg { flex: none; }
.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.65fr);
  align-items: start;
  gap: clamp(16px, 3vw, 28px);
  margin-top: 22px;
}
.letter-stage { position: relative; min-width: 0; margin-top: 88px; }
.contact-topics, .contact-form { display: grid; gap: 12px; }
.contact-topics h2, .contact-form h2 { font-size: 1.15rem; font-weight: 750; }
.contact-topic {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 13px 15px;
  text-align: left;
}
.contact-topic > svg { margin-top: 2px; color: var(--contact-accent, #f4c46c); }
.contact-page :is(.contact-topic:hover, .contact-topic[aria-pressed='true']) { border-color: var(--contact-accent, #f4c46c); }
.contact-page .contact-topic:hover:not(:focus-visible) { outline: none; filter: none; }
.contact-topic small { display: block; margin-top: 3px; line-height: 1.5; }
.contact-form { gap: 16px; padding: clamp(16px, 3vw, 28px); }
.contact-sent {
  --sent-color: #70e5b5;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 22px;
  padding: clamp(32px, 5vw, 58px) clamp(18px, 4vw, 42px);
  text-align: center;
  overflow-wrap: anywhere;
  scroll-margin-block: 90px 24px;
  box-shadow: inset 0 0 0 1px #48cfa24d;
}
.contact-sent:focus { outline: none; }
.contact-sent:focus-visible { outline: 2px solid var(--sent-color); outline-offset: 3px; }
.sent-icon {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  color: var(--sent-color);
  border: 1px solid #3ec49e7a;
  background: #32bb931c;
}
.contact-sent .sent-icon svg { animation: reveal-check 2.2s both; }
@media (prefers-reduced-motion:reduce) { .contact-sent .sent-icon svg { animation:none } }
@keyframes reveal-check { 0%,54% { opacity:0 } 65%,100% { opacity:1 } }
.contact-sent h2 { color: var(--sent-color); font-size: clamp(21px, 3vw, 27px); line-height: 1.35; font-weight: 800; }
.contact-sent p { margin-top: 12px; font-size: 15px; line-height: 1.75; }
.contact-sent strong { color: var(--contact-accent, #f4c46c); }
:global(html.factum-light .contact-sent) { --sent-color: #096343; }
:global(html.factum-light .contact-page) { --contact-accent: #805415; }
.contact-field {
  display: grid;
  gap: 6px;
}
.contact-field label {
  font-weight: 700;
}
.contact-field textarea {
  min-height: 130px;
  resize: vertical;
}
.contact-help {
  font-size: 13px;
}
.contact-help.error { color: #ef857b; }
.contact-count { text-align: right; }
.contact-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 16px;
}
.contact-button {
  gap: 8px;
  min-height: 44px;
}
.contact-button:disabled {
  cursor: not-allowed;
  opacity: .62;
}
.contact-page :is(a, input, textarea, button):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -3px;
}
@media (max-width: 700px) {
  .contact-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
