<script setup lang="ts">
import { ArrowUpRight, Atom, Sprout } from 'lucide-vue-next'
import { earthLayers, type EarthLayerId } from '~/data/earth/interior'
import { earthLayerGuide, elementNames } from '~/data/earth/layerGuide'

const props = defineProps<{ layer: (typeof earthLayers)[number] }>()
const emit = defineEmits<{ select: [id: EarthLayerId] }>()
const guide = computed(() => earthLayerGuide[props.layer.id])
const percent = new Intl.NumberFormat('hy-AM', { maximumFractionDigits: 2 })
</script>

<template>
  <section id="earth-layer-guide" class="panel layer-guide" tabindex="-1" :style="{ '--layer-accent': layer.color }" aria-labelledby="earth-layer-guide-title">
    <div class="guide-header">
      <h3 id="earth-layer-guide-title">Բաղադրություն և կյանք</h3>
      <div class="guide-layers" role="group" aria-label="Ընտրել շերտը">
        <button v-for="item in earthLayers" :key="item.id" type="button" :aria-pressed="item.id === layer.id"
          :style="{ '--option-accent': item.color }" @click="emit('select', item.id)">
          <span aria-hidden="true" />{{ item.name }}
        </button>
      </div>
    </div>

    <div class="guide-columns">
      <article class="guide-chemistry">
        <h4><Atom :size="19" aria-hidden="true" />Քիմիական տարրեր</h4>
        <p v-if="layer.id === 'crust'" class="guide-note">Մոտավոր տոկոսները՝ ըստ երկրակեղևի զանգվածի</p>
        <ul class="element-grid" aria-label="Հիմնական տարրերը">
          <li v-for="entry in guide.elements" :key="entry.symbol">
            <span class="element-symbol">{{ entry.symbol }}</span>
            <span class="element-name">{{ elementNames[entry.symbol] }}</span>
            <strong v-if="entry.percent !== undefined">{{ percent.format(entry.percent) }}%</strong>
          </li>
        </ul>
        <p>{{ guide.chemistry }}</p>
        <div v-if="guide.candidates" class="guide-candidates">
          <h5>Հնարավոր թեթև տարրեր</h5>
          <ul>
            <li v-for="symbol in guide.candidates" :key="symbol">{{ elementNames[symbol] }} ({{ symbol }})</li>
          </ul>
        </div>
        <a class="guide-source" :href="guide.chemistrySource.url" target="_blank" rel="noopener noreferrer">
          {{ guide.chemistrySource.name }} <ArrowUpRight :size="12" aria-hidden="true" />
        </a>
      </article>

      <article class="guide-life">
        <h4><Sprout :size="19" aria-hidden="true" />Կա՞ կյանք այստեղ</h4>
        <p>{{ guide.life }}</p>
        <ol v-if="guide.examples" class="life-examples">
          <li v-for="example in guide.examples" :key="example.title">
            <span class="life-place">{{ example.place }}</span>
            <h5>{{ example.title }}</h5>
            <p v-if="example.species" class="life-species" lang="la">{{ example.species }}</p>
            <p>{{ example.text }}</p>
            <a class="guide-source" :href="example.source.url" target="_blank" rel="noopener noreferrer">
              {{ example.source.name }} <ArrowUpRight :size="12" aria-hidden="true" />
            </a>
          </li>
        </ol>
      </article>
    </div>
  </section>
</template>

<style scoped>
.layer-guide {
  margin-top: 24px;
  padding: clamp(18px, 3vw, 30px);
  border-top: 2px solid var(--layer-accent);
  background: radial-gradient(ellipse at 5% 0, color-mix(in srgb, var(--layer-accent) 9%, transparent), transparent 52%), #0b1729;
  scroll-margin-top: calc(94px + env(safe-area-inset-top, 0px));
}
.guide-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 18px;
  border-bottom: 1px solid #7897b344;
}
.guide-header h3 { color: #edf3fa; font-size: clamp(18px, 2.4vw, 25px); font-weight: 750; }
.guide-layers { display: flex; flex-wrap: wrap; gap: 7px; }
.guide-layers button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 8px 11px;
  border: 1px solid #7897b344;
  border-radius: 9px;
  background: #101f33;
  color: #c6d5e6;
  font-size: 11px;
  text-align: left;
}
.guide-layers button:hover, .guide-layers button[aria-pressed=true] {
  border-color: var(--option-accent);
  color: var(--option-accent);
}
.guide-layers button span { width: 7px; height: 7px; flex: 0 0 auto; border-radius: 50%; background: var(--option-accent); }
.guide-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(22px, 4vw, 44px); padding-top: 22px; }
.guide-columns h4 { display: flex; align-items: center; gap: 9px; margin-bottom: 10px; color: #edf3fa; font-size: 16px; font-weight: 700; }
.guide-columns h4 svg { flex: 0 0 auto; color: var(--layer-accent); }
.guide-columns p { color: #c2d2e4; font-size: 13px; line-height: 1.85; }
.guide-columns .guide-note { color: #aabed5; font-size: 11px; }
.element-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 96px), 1fr)); gap: 8px; margin: 14px 0 16px; }
.element-grid li {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 10px;
  border: 1px solid #7897b344;
  border-radius: 10px;
  background: #14253b;
}
.element-symbol { color: var(--layer-accent); font-size: 24px; line-height: 1.1; font-weight: 750; }
.element-name { color: #dae6f3; font-size: 11px; overflow-wrap: anywhere; }
.element-grid strong { color: #b7cbe1; font-size: 11px; font-variant-numeric: tabular-nums; }
.guide-candidates { margin-top: 16px; }
.guide-candidates h5, .life-examples h5 { color: #e5edf6; font-size: 13px; font-weight: 700; }
.guide-candidates ul { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.guide-candidates li { padding: 5px 8px; border: 1px dashed #91a5bd8c; border-radius: 7px; color: #c2d2e4; font-size: 11px; }
.guide-source {
  display: inline-block;
  margin-top: 8px;
  color: #dac497;
  font-size: 11px;
  line-height: 1.7;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.guide-source svg { display: inline-block; vertical-align: middle; }
.life-examples { display: grid; gap: 16px; margin-top: 16px; padding-inline-start: 15px; border-inline-start: 1px solid #7897b366; }
.life-examples li { position: relative; }
.life-examples li::before {
  position: absolute;
  inset-inline-start: -19px;
  top: 5px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--layer-accent);
  content: '';
}
.life-place { display: block; margin-bottom: 4px; color: var(--layer-accent); font-size: 11px; }
.life-examples h5 { margin-bottom: 3px; }
.life-examples .life-species { color: #aabed5; font-style: italic; overflow-wrap: anywhere; }
@media (max-width: 730px) {
  .guide-columns { grid-template-columns: minmax(0, 1fr); }
  .guide-life { padding-top: 20px; border-top: 1px solid #7897b344; }
}
@media (max-width: 480px) {
  .guide-layers { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; }
}
</style>
