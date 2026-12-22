<script setup lang="ts">
import { ChevronLeft, ChevronRight, CircleHelp } from 'lucide-vue-next'

const props = defineProps<{ questions: (string | {key:string;title:string})[] }>()
const index = ref(0)
const selected = computed(() => props.questions[index.value])
const question = computed(() => typeof selected.value === 'string' ? selected.value : selected.value?.title)
const article = computed(() => typeof selected.value === 'object' ? selected.value.key : undefined)
watch(() => props.questions, () => { index.value = 0 })

function move(direction: number) {
  const count = props.questions.length
  if (count > 1) index.value = (index.value + direction + count) % count
}
</script>

<template>
  <div v-if="question" class="question-strip" role="group" aria-label="Առաջարկվող հարցեր"
    @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
    <NuxtLink class="question" :to="{ path: '/search', query: { q: question, article } }" no-prefetch>
      <CircleHelp :size="17" aria-hidden="true" />
      <span aria-live="polite" aria-atomic="true">{{ question }}</span>
    </NuxtLink>
    <template v-if="questions.length > 1">
      <button type="button" aria-label="Նախորդ հարցը" @click="move(-1)"><ChevronLeft :size="17" aria-hidden="true" /></button>
      <button type="button" aria-label="Հաջորդ հարցը" @click="move(1)"><ChevronRight :size="17" aria-hidden="true" /></button>
    </template>
  </div>
</template>

<style scoped>
.question-strip {
  --ink: #e3efff;
  --accent: #f2cb8c;
  --edge: #426184;
  --fill: #071932d9;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 9px;
}
html.factum-light .question-strip {
  --ink: #19395c;
  --accent: #86520c;
  --edge: #adc5e1;
  --fill: #f4f9ffeb;
}
.question {
  flex: 1;
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: 38px;
  gap: 9px;
  padding: 5px 12px;
  border: 1px solid var(--edge);
  border-radius: 18px;
  color: var(--ink);
  background: var(--fill);
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.question svg { color: var(--accent); flex-shrink: 0; }
button {
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--edge);
  background: var(--fill);
  color: var(--ink);
}
:is(.question, button):hover { border-color: var(--accent); color: var(--accent); }
:is(.question, button):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (max-width: 600px) {
  .question-strip { gap: 4px; }
  .question { min-height: 42px; padding-inline: 10px; border-radius: 14px; }
  .question svg { display: none; }
  button { width: 40px; height: 40px; }
}
</style>
