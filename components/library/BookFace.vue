<script setup lang="ts">
import {coverProjection, frontTransform} from '~/utils/library/bookFront'

const props = defineProps<{src?: string; alt: string; loading?: 'lazy'|'eager'}>()
const board = computed(() => coverProjection(props.src))
const frame = ref<HTMLElement>()
const size = shallowRef<{width:number;height:number}>()
const transform = computed(() => board.value && size.value
  ? frontTransform(board.value, size.value.width, size.value.height) : undefined)

// Observe just the affected editions. The same book appears at several sizes.
watchPostEffect(onCleanup => {
  const element = frame.value
  if (!element || !board.value || typeof ResizeObserver === 'undefined') return
  const observer = new ResizeObserver(([entry]) => {
    const rect = entry?.contentRect
    if (rect?.width && rect.height) size.value = rect
  })
  observer.observe(element)
  onCleanup(() => observer.disconnect())
})
</script>

<template>
  <span ref="frame" class="book-face">
    <img :src="src" :alt="alt" :loading="loading" decoding="async" :style="{transform}" :class="{projected:transform}"/>
  </span>
</template>

<style scoped>
.book-face{display:block;position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;flex-shrink:0}
.book-face img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain}
.book-face img.projected{object-fit:fill;transform-origin:0 0}
</style>
