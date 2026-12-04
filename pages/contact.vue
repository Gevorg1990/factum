<script setup lang="ts">
import { BookOpenCheck, Lightbulb, Mail, ShieldCheck, UserRound } from 'lucide-vue-next'

const config = useRuntimeConfig()
const contactEmail = config.public.contactEmail.trim()
const mailto = /^[a-z\d._+-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(contactEmail)
  ? `mailto:${contactEmail}`
  : ''
const subject = ref('')
const message = ref('')
const messageLimit = 1000
const topics = [
  { title: 'Առաջարկ', description: 'Գաղափար նոր նյութի կամ գործառույթի համար։', icon: Lightbulb },
  { title: 'Սխալ նյութում', description: 'Նշիր նյութը և այն հատվածը, որն ուղղման կարիք ունի։', icon: BookOpenCheck },
  { title: 'Հեղինակային իրավունքներ', description: 'Հարց նկարի, տեքստի կամ այլ նյութի օգտագործման վերաբերյալ։', icon: ShieldCheck },
  { title: 'Հաշվի տվյալներ', description: 'Հարց քո հաշվի կամ տվյալների վերաբերյալ։', icon: UserRound },
]

function openEmail() {
  const title = subject.value.trim()
  const body = message.value.trim().replace(/\r?\n/g, '\r\n')
  if (!mailto || !title || !body) return
  window.location.href = `${mailto}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

useSeoMeta({ title: 'Կապ մեզ հետ · COGNITIO' })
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
          :aria-pressed="subject === topic.title" @click="subject = topic.title">
          <component :is="topic.icon" :size="20" aria-hidden="true" />
          <span><strong>{{ topic.title }}</strong><small class="muted">{{ topic.description }}</small></span>
        </button>
      </section>
      <form class="panel contact-form" aria-labelledby="contact-form-title" aria-describedby="contact-instructions" @submit.prevent="openEmail">
        <h2 id="contact-form-title">Գրիր նամակ</h2>
        <div class="contact-field">
          <label for="contact-subject">Թեմա</label>
          <input id="contact-subject" v-model="subject" name="subject" class="input" type="text" maxlength="100" required>
        </div>
        <div class="contact-field">
          <label for="contact-message">Հաղորդագրություն</label>
          <textarea
            id="contact-message"
            v-model="message"
            name="message"
            class="input"
            rows="6"
            :maxlength="messageLimit"
            aria-describedby="contact-message-length"
            required
          />
          <p id="contact-message-length" class="muted contact-help contact-count">{{ message.length }} / {{ messageLimit }} նիշ</p>
        </div>
        <div class="contact-actions">
          <button class="btn contact-button" type="submit" :disabled="!mailto || !subject.trim() || !message.trim()">
            <Mail :size="18" aria-hidden="true" /> Ուղարկել էլ․ փոստով
          </button>
          <p id="contact-instructions" class="muted contact-help">
            {{ mailto ? 'Կոճակը կբացի պատրաստի նամակը քո փոստային հավելվածում, որտեղից կարող ես ուղարկել այն։' : 'Կապի էլ․ հասցեն դեռ հրապարակված չէ։' }}
          </p>
        </div>
      </form>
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
