<script setup lang="ts">
import { ArrowUpRight, BookOpen, ScrollText } from 'lucide-vue-next'

const [about] = await usePublishedContent<{ title: string; text: string }>('PAGE', [], { key: 'about', limit: 1 })
const title = about?.title || 'COGNITIO'
const [intro, ...paragraphs] = (about?.text.trim() ||
  'COGNITIO-ն հայերեն կրթական հարթակ է։ Այստեղ կարող ես ուսումնասիրել Հայոց պատմությունը, կարդալ Աստվածաշունչը, բացահայտել գիտությունն ու արվեստը և փորձել գիտելիքներդ։'
).split(/\r?\n\s*\r?\n/u)

useSeoMeta({
  title: 'Մեր մասին · COGNITIO',
  description: intro?.slice(0, 200),
})
</script>

<template>
  <main class="shell about-page">
    <article class="panel about-story" aria-labelledby="about-title">
      <header class="about-intro">
        <div class="about-lead">
          <h1 class="about-label gold">Մեր մասին</h1>
          <h2 id="about-title">{{ title }}</h2>
          <p>{{ intro }}</p>
        </div>
        <img src="/images/optimized/bible-manuscript-a45f134d.webp" alt="" width="640" height="360" decoding="async">
      </header>

      <div v-if="paragraphs.length" class="about-letter">
        <p v-for="(paragraph, index) in paragraphs" :key="index">{{ paragraph }}</p>
      </div>

      <nav class="about-reading" aria-label="Կարդա նաև">
        <NuxtLink to="/history?event=451" no-prefetch>
          <ScrollText aria-hidden="true" :size="26" />
          <span><small class="muted">Հայոց պատմություն</small>Ավարայրի ճակատամարտը</span>
          <ArrowUpRight aria-hidden="true" :size="18" />
        </NuxtLink>
        <NuxtLink to="/bible?book=luke&amp;chapter=10&amp;verses=25-37" no-prefetch>
          <BookOpen aria-hidden="true" :size="26" />
          <span><small class="muted">Ղուկաս 10․25–37</small>Բարի սամարացու առակը</span>
          <ArrowUpRight aria-hidden="true" :size="18" />
        </NuxtLink>
      </nav>
    </article>
  </main>
</template>

<style scoped>
.about-page {
  --accent: #e9c787;
  max-width: 1090px;
  padding-top: clamp(20px, 3.2vw, 42px);
  overflow-wrap: anywhere;
}
.about-story {
  overflow: hidden;
  border-color: #d7b57347;
  background: linear-gradient(140deg, #121f38, #081225 75%);
}
.about-intro {
  position: relative;
  isolation: isolate;
  border-bottom: 1px solid #d7b57345;
}
.about-lead { width: 57%; padding: clamp(26px, 3.5vw, 42px); }
.about-label { display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 700; color: var(--accent); }
.about-label::before { content: ''; width: 36px; height: 1px; background: currentColor; }
.about-intro h2 { font-size: clamp(28px, 3.6vw, 44px); font-weight: 800; line-height: 1.3; margin: 14px 0 20px; text-wrap: balance; }
.about-page p { white-space: pre-line; text-wrap: pretty; font-size: clamp(16px, 1.45vw, 18px); line-height: 1.8; }
.about-intro img {
  position: absolute;
  inset: 0 0 0 auto;
  z-index: -1;
  width: 51%;
  height: 100%;
  object-fit: cover;
  mask-image: linear-gradient(90deg, transparent 5%, #000 40%);
}
.about-letter, .about-reading { width: min(810px, 100% - 88px); margin: clamp(26px, 3vw, 38px) auto 0; }
.about-letter p + p { margin-top: 1.15em; }
.about-letter p:last-child:not(:only-child) { padding-inline-start: 20px; border-inline-start: 2px solid var(--accent); font-weight: 600; color: var(--accent); }
.about-reading { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid #879bc34d; }
.about-reading a { display: flex; align-items: center; gap: 14px; padding: 22px 12px; font-size: 15px; font-weight: 700; }
.about-reading a + a { border-inline-start: 1px solid #879bc34d; padding-inline-start: 24px; }
.about-reading svg { color: var(--accent); flex-shrink: 0; }
.about-reading svg:last-child { margin-inline-start: auto; }
.about-reading small { display: block; margin-bottom: 4px; font-weight: 500; }
.about-reading a:hover { background: #d7b57312; }
.about-reading a:focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
:global(html.factum-light .about-page) { --accent: #805419; }
@media (max-width: 800px) {
  .about-intro img { position: static; width: 100%; height: auto; max-height: 260px; mask-image: linear-gradient(transparent, #000 30%); }
  .about-lead { width: 100%; padding: 22px 20px 10px; }
  .about-letter, .about-reading { width: calc(100% - 40px); }
  .about-letter p:last-child:not(:only-child) { padding-inline-start: 14px; }
  .about-intro h2 { margin-block: 10px 14px; }
  .about-reading { grid-template-columns: 1fr; }
  .about-reading a, .about-reading a + a { gap: 10px; padding: 16px 0; border-inline-start: 0; font-size: 14px; }
  .about-reading a + a { border-top: 1px solid #879bc34d; }
}
</style>
