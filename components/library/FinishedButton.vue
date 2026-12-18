<script setup lang="ts">
import { Check, Circle } from 'lucide-vue-next'

const props = defineProps<{ id: string; title: string }>()
const { finished, toggleFinished } = useFinishedBooks()
const done = computed(() => finished.has(props.id))
const label = computed(() => done.value ? 'Նշել որպես չկարդացած' : 'Նշել որպես կարդացած')
</script>

<template>
  <button type="button" class="book-finished" :aria-pressed="done" :title="label"
    :aria-label="label + ' · ' + title" @click="toggleFinished(id)">
    <Check v-if="done" :size="16" :stroke-width="3" aria-hidden="true" />
    <Circle v-else :size="14" aria-hidden="true" />
    {{ done ? 'Կարդացած է' : 'Նշել որպես կարդացած' }}
  </button>
</template>

<style scoped>
button.book-finished[aria-pressed="true"][type="button"] {
  color: #c2f5e2;
  background: #17433c;
  border-color: #64bf9f;
}
button.book-finished[aria-pressed="true"][type="button"]:hover { background: #225849; }
button.book-finished:focus-visible { outline: 2px solid #e8cc91; outline-offset: 2px; }
</style>
