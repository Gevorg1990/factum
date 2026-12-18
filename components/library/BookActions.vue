<script setup lang="ts">
import { ArrowUpRight, BookOpen, Clock3, Heart, Volume2 } from 'lucide-vue-next'
import type { LibraryBook } from '~/data/library/catalog'
import { readingPositionLabel, type ReadingBookmark } from '~/utils/library/reading'

const props = defineProps<{ book: LibraryBook; saved: boolean; panel?: boolean; bookmark?: ReadingBookmark }>()
const emit = defineEmits<{ read: []; listen: []; save: []; resume: [] }>()
const position = computed(() => props.bookmark && readingPositionLabel(props.book.topic, props.bookmark))
</script>

<template>
  <div class="book-actions" :class="panel ? 'book-panel-actions' : 'catalog-reading-actions'">
    <a v-if="book.editionUrl" class="book-read-action catalog-read" :href="book.editionUrl"
      target="_blank" rel="noopener noreferrer" title="Կարդալ թվային հրատարակությունը նոր ներդիրում">
      <ArrowUpRight :size="15" aria-hidden="true"/>Կարդալ գիրքը
    </a>
    <template v-else-if="book.file">
      <button type="button" class="book-read-action catalog-read" @click="emit('read')">
        <BookOpen :size="15" aria-hidden="true"/>{{ panel ? 'Կարդալ գիրքը' : 'Կարդալ' }}
      </button>
      <button v-if="book.hasAudio === true" type="button" class="book-listen-action catalog-read catalog-listen" @click="emit('listen')">
        <Volume2 :size="15" aria-hidden="true"/>Լսել
      </button>
    </template>
    <button type="button" class="book-save-action catalog-favorite save-control" :aria-pressed="saved" @click="emit('save')">
      <Heart :size="15" :fill="saved ? 'currentColor' : 'none'" aria-hidden="true"/>{{ saved ? 'Պահպանված է' : 'Պահպանել' }}
    </button>
    <LibraryFinishedButton :id="book.id" :title="book.title" />
    <button v-if="book.file && position" type="button" class="catalog-resume"
      :title="'Շարունակել կարդալ · ' + (bookmark?.excerpt || position)"
      :aria-label="'Շարունակել կարդալ · ' + position" @click="emit('resume')">
      <Clock3 :size="15" aria-hidden="true"/><span>{{ position }}</span>
    </button>
  </div>
</template>

<style scoped>
.book-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; min-width: 0; }
.book-actions > :is(button, a) {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  flex: 0 0 auto; box-sizing: border-box; max-width: 100%; min-height: 38px; padding: 8px 10px;
  border: 1px solid #c3a46d80; border-radius: 9px; color: #f4dfb5; background: #c3a46d14;
  font-family: inherit; font-size: 11px; font-weight: 650; line-height: 1.45;
  text-decoration: none; cursor: pointer; transition: background .16s, border-color .16s;
}
.book-actions > :is(button, a):is(:hover, [aria-pressed="true"]) { background: #c3a46d2b; border-color: #e4c78f; }
.book-actions > :is(button, a):focus-visible { outline: 2px solid #e8cc91; outline-offset: 2px; }
.book-actions svg { flex-shrink: 0; }
.book-actions .catalog-resume { flex-shrink: 1; min-width: 0; }
.catalog-resume span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (pointer: coarse) { .book-actions > :is(button, a) { min-height: 44px; } }
</style>
