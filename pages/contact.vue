<script setup lang="ts">
import { Mail } from 'lucide-vue-next'

const config = useRuntimeConfig()
const contactEmail = config.public.contactEmail.trim()
const mailto = /^[a-z\d._+-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(contactEmail)
  ? `mailto:${contactEmail}`
  : ''
const subject = ref('')
const message = ref('')
const messageLimit = 1000

function openEmail() {
  const title = subject.value.trim()
  const body = message.value.trim().replace(/\r?\n/g, '\r\n')
  if (!mailto || !title || !body) return
  window.location.href = `${mailto}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

useSeoMeta({ title: 'Կապ մեզ հետ · COGNITIO' })
</script>

<template>
  <SiteInformation title="Կապ մեզ հետ">
    <p>Կարող ես գրել նյութերում գտած սխալների, առաջարկների, հեղինակային իրավունքների կամ հաշվի տվյալների վերաբերյալ։</p>
    <p v-if="mailto" class="contact-address">
      Էլ․ փոստ՝ <a :href="mailto" class="gold">{{ contactEmail }}</a>
    </p>

    <form class="contact-form" aria-describedby="contact-instructions" @submit.prevent="openEmail">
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
        <p id="contact-message-length" class="muted contact-help">Մինչև {{ messageLimit }} նիշ</p>
      </div>
      <div class="contact-actions">
        <button class="btn contact-button" type="submit" :disabled="!mailto || !subject.trim() || !message.trim()">
          <Mail :size="18" aria-hidden="true" /> Բացել նամակը
        </button>
        <p id="contact-instructions" class="muted contact-help">
          {{ mailto ? 'Նամակը կբացվի քո փոստային հավելվածում։ Այն կարող ես ուղարկել այնտեղից։' : 'Կապի էլ․ հասցեն դեռ հրապարակված չէ։' }}
        </p>
      </div>
    </form>
  </SiteInformation>
</template>

<style scoped>
.contact-form {
  display: grid;
  gap: 18px;
  margin-top: 24px;
}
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
.contact-form :is(input, textarea, button):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
</style>
