<script setup lang="ts">
import {useCoverDisplay} from '~/utils/library/coverDisplay'
import {coverProjection, frontTransform} from '~/utils/library/bookFront'

const props = defineProps<{
  src?: string; alt: string; loading?: 'lazy'|'eager'
  mode?: 'hover'|'panel'; preview?: string
}>()

const {detail,ready,failed} = useCoverDisplay(props)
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
    <img v-if="preview && !ready" :src="preview" :alt="alt" decoding="sync"
      :style="{transform}" :class="{projected:transform}"/>
    <img v-if="detail" :key="detail" :src="detail" :srcset="loading==='lazy' ? imageSources(src,'small') : undefined"
      sizes="(max-width:600px) 35vw, 145px" :alt="alt" :loading="loading" decoding="async"
      :style="{transform}" :class="{projected:transform, pending:preview && !ready}"
      @load="preview && (ready=true)" @error="failed"/>
  </span>
</template>

<style scoped>
.book-face{display:block;position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;flex-shrink:0}
.book-face img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:fill}
.book-face img.pending{visibility:hidden}
.book-face img.projected{transform-origin:0 0}
.book-face::after{
 content:'';position:absolute;inset:0;pointer-events:none;
 background:linear-gradient(90deg,#0d060957 0%,#fffbef38 2%,#fff0 4.6%,#0d060933 6%,#fff5e027 7.4%,transparent 9%,transparent 97%,#0002),
 linear-gradient(120deg,#fff2,transparent 31%,transparent 74%,#2414030d);
 box-shadow:inset 0 1px 1px #fff5,inset 0 -1px 1px #24140688,inset 1px 0 1px #11090480;
}
</style>
