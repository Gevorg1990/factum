<script setup lang="ts">
import { ArrowUpRight, Brain, HeartHandshake, Link2, Share2 } from 'lucide-vue-next'

const props = defineProps<{ publicOrigin: string }>()
// Fetch alongside the page during SSR. A missing footer setting can use the
// standard note without interrupting navigation or the page itself.
const {data:note} = useFetch('/api/content',{
  query:{kind:'SETTING',key:'footer',limit:100},
  transform:(page:{items:{text?:string}[]})=>page.items[0]?.text || '',
  timeout:2500,retry:0,
})
const route = useRoute()
const links = [
  { to: '/about', label: 'Մեր մասին' },
  { to: '/contact', label: 'Կապ մեզ հետ' },
  { to: '/privacy', label: 'Գաղտնիության քաղաքականություն' },
  { to: '/terms', label: 'Օգտագործման պայմաններ' },
]
const message = ref('')
const manualUrl = ref('')
const manualInput = ref<HTMLInputElement>()
const sharePath = computed(() => ['/admin', '/profile', '/login', '/search'].includes(route.path.replace(/\/$/, '')) ? '/' : route.path)

watch(() => route.fullPath, () => {
  message.value = ''
  manualUrl.value = ''
})

function shareUrl() {
  const url = new URL(props.publicOrigin || window.location.origin)
  url.pathname = sharePath.value
  url.search = ''
  url.hash = ''
  return url.href
}

async function copyLink(url = shareUrl()) {
  try {
    await navigator.clipboard.writeText(url)
    manualUrl.value = ''
    message.value = 'Հղումը պատճենվեց։'
  } catch {
    manualUrl.value = url
    message.value = 'Կարող ես պատճենել հղումը ստորև։'
    await nextTick()
    manualInput.value?.focus()
    manualInput.value?.select()
  }
}

async function sharePage() {
  const url = shareUrl()
  if (navigator.share) {
    try {
      await navigator.share({ title: sharePath.value === '/' ? 'COGNITIO — Գիտելիքի աշխարհ' : document.title, url })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }
  await copyLink(url)
}
</script>

<template>
  <footer class="site-footer">
    <div class="shell">
      <div class="footer-columns">
        <div>
          <NuxtLink prefetch-on="interaction" to="/" class="footer-brand">
            <span class="brand-mark"><Brain :size="24" :stroke-width="1.5" aria-hidden="true" /></span>
            <span>COGNITIO</span>
          </NuxtLink>
          <p class="footer-description">Հայերեն գիտելիք՝ բոլորի համար։</p>
        </div>

        <nav aria-labelledby="footer-nav-heading">
          <h2 id="footer-nav-heading">Կայքի մասին</h2>
          <ul class="footer-links">
            <li v-for="link in links" :key="link.to">
              <NuxtLink prefetch-on="interaction" :to="link.to">{{ link.label }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <section id="site-share" class="footer-share" aria-labelledby="footer-share-heading" tabindex="-1">
          <h2 id="footer-share-heading">{{ sharePath === '/' ? 'Կիսվիր կայքով' : 'Կիսվիր այս էջով' }}</h2>
          <div class="share-buttons">
            <button type="button" @click="sharePage">
              <Share2 :size="16" aria-hidden="true" /> Կիսվել
            </button>
            <button type="button" @click="copyLink()">
              <Link2 :size="17" aria-hidden="true" /> Պատճենել հղումը
            </button>
          </div>
          <p class="share-status" role="status">{{ message }}</p>
          <input
            v-if="manualUrl"
            ref="manualInput"
            class="manual-link"
            aria-label="Կիսվելու հղում"
            :value="manualUrl"
            readonly
          >
        </section>

        <section class="footer-support" aria-labelledby="footer-support-heading">
          <h2 id="footer-support-heading"><HeartHandshake :size="20" aria-hidden="true" /> Աջակցիր մեզ</h2>
          <p>Օգնիր զարգացնել հայերեն կրթական նյութերը։</p>
          <NuxtLink prefetch-on="interaction" to="/support" class="support-link">
            Նվիրատվության էջ <ArrowUpRight :size="16" aria-hidden="true" />
          </NuxtLink>
        </section>
      </div>

      <div class="footer-bottom">{{ note || 'COGNITIO · Գիտելիքը բոլորի համար' }}</div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  --footer-ink: #eef2fb;
  --footer-muted: #b8c3d8;
  --footer-accent: #efd096;
  --footer-line: #8997c047;
  --footer-surface: #0a1224;
  --footer-glow: #233659;
  --footer-card: #e7be7912;
  margin-top: 64px;
  border-top: 1px solid var(--footer-line);
  background: radial-gradient(ellipse at 12% 0, var(--footer-glow), transparent 65%), var(--footer-surface);
  color: var(--footer-ink);
}
:global(html.factum-light) .site-footer {
  --footer-ink: #18314d;
  --footer-muted: #435970;
  --footer-accent: #794b1d;
  --footer-line: #243a602f;
  --footer-surface: #f4f7fc;
  --footer-glow: #e4ebf8;
  --footer-card: #fff4e3;
}
.footer-columns {
  display: grid;
  grid-template-columns: 1fr 1.05fr 1.2fr 1.05fr;
  align-items: start;
  gap: 28px;
  padding-block: 36px 30px;
}
.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  font: 900 22px/1 Arial, sans-serif;
  letter-spacing: .11em;
}
.brand-mark {
  display: grid;
  width: 43px;
  height: 43px;
  place-items: center;
  border: 1px solid var(--footer-line);
  border-radius: 13px;
  color: var(--footer-accent);
  background: var(--footer-card);
}
.footer-description, .footer-support p {
  margin-top: 10px;
  color: var(--footer-muted);
  font-size: 13px;
  line-height: 1.65;
}
h2 { font-size: 14px; font-weight: 750; }
.footer-links { margin-top: 8px; }
.footer-links a {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  color: var(--footer-muted);
  font-size: 13px;
}
.footer-links a:hover { color: var(--footer-accent); }
.footer-share { scroll-margin-top: 92px; }
.share-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.share-buttons button, .support-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 8px 11px;
  border: 1px solid var(--footer-line);
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
}
.share-buttons button:hover, .support-link:hover { border-color: var(--footer-accent); }
.share-status {
  min-height: 1.5em;
  margin-top: 7px;
  color: var(--footer-muted);
  font-size: 12px;
}
.manual-link {
  width: 100%;
  padding: 8px;
  border: 1px solid var(--footer-line);
  border-radius: 8px;
  background: var(--footer-surface);
  color: var(--footer-ink);
  font-size: 16px;
}
.footer-support {
  padding: 16px;
  border: 1px solid var(--footer-line);
  border-radius: 16px;
  background: var(--footer-card);
}
.footer-support h2 { display: flex; align-items: center; gap: 8px; color: var(--footer-accent); }
.support-link { margin-top: 12px; color: var(--footer-accent); }
.footer-bottom {
  padding-block: 16px max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--footer-line);
  color: var(--footer-muted);
  font-size: 12px;
  overflow-wrap: anywhere;
}
a:focus-visible, button:focus-visible, input:focus-visible, .footer-share:focus-visible {
  outline: 2px solid var(--footer-accent);
  outline-offset: 3px;
}
@media (max-width: 960px) {
  .footer-columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .site-footer { margin-top: 40px; }
  .footer-columns { grid-template-columns: 1fr; gap: 22px; padding-block: 26px 22px; }
  .footer-links { display: flex; flex-wrap: wrap; gap: 0 20px; }
}
</style>
