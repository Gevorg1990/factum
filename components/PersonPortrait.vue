<script setup lang="ts">
import type { Person } from '~/data/personTypes'

const props = defineProps<{
  person: Pick<Person, 'id' | 'name' | 'portrait' | 'portraitFrame'>
  size?: 'small' | 'large' | 'biography'
}>()

const portraitUrl = computed(() => props.person.portrait || '')
// Keep the original stamps and archive scans intact. The window belongs to
// this exact source path, so a replacement uploaded in the CMS has no crop.
// Values are the source size followed by the portrait's left, top, right, bottom.
const windowStyle = computed(() => {
  const frame = props.person.portraitFrame
  if (!frame || frame.src !== portraitUrl.value) return
  const bounds = frame.bounds
  if (!Array.isArray(bounds) || bounds.length !== 6 || !bounds.every(Number.isFinite)) return
  const [w, h, left, top, right, bottom] = bounds
  if (left < 0 || top < 0 || right > w || bottom > h || right <= left || bottom <= top) return
  const width = right - left
  const height = bottom - top
  return {
    frame: { width: `min(100cqw, ${100 * width / height}cqh)`, aspectRatio: `${width} / ${height}` },
    image: {
      width: `${100 * w / width}%`, height: `${100 * h / height}%`,
      left: `${-100 * left / width}%`, top: `${-100 * top / height}%`,
      maxWidth: 'none', maxHeight: 'none', padding: '0', objectFit: 'fill' as const,
    }
  }
})
const failed = ref(false)

watch(portraitUrl, () => { failed.value = false })
</script>

<template>
  <div class="portrait" :class="`portrait-${size || 'large'}`">
    <span v-if="portraitUrl && !failed" class="portrait-frame" :class="{ framed: windowStyle }" :style="windowStyle?.frame">
      <img
        class="portrait-image"
        :style="windowStyle?.image"
        :src="portraitUrl"
        :srcset="windowStyle || size==='biography' ? undefined : imageSources(portraitUrl, size==='small'?'small':'card')"
        :sizes="size==='small' ? '112px' : '(max-width:639px) 90vw, (max-width:1023px) 46vw, 320px'"
        :alt="person.name + ' — դիմանկար'"
        loading="lazy"
        decoding="async"
        @error="failed = true"
      />
    </span>
    <div v-else class="portrait-placeholder">
      <span role="img" :aria-label="person.name">👤</span>
    </div>
  </div>
</template>

<style scoped>
.portrait {
  position: relative;
  container-type: size;
  overflow: hidden;
  border: 1px solid #5b6b86;
  border-radius: 14px;
  flex-shrink: 0;
  background: linear-gradient(145deg, #233854, #0a1528);
}
.portrait-small { width: 76px; height: 88px; }
.portrait-large { width: 100%; aspect-ratio: 4 / 5; max-height: 280px; }
.portrait-biography { width: 100%; aspect-ratio: 4 / 5; }
.portrait-frame {
  display: block;
  position: absolute;
  width: 100%;
  max-width: 100%;
  max-height: 100%;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  overflow: hidden;
}
.portrait-frame:not(.framed) { height: 100%; }
.portrait-image,
.portrait-placeholder {
  position: absolute;
  inset: 0;
}
.portrait-image {
  display: block;
  width: 100%;
  height: 100%;
  padding: 4px;
  object-fit: contain;
  object-position: center;
}
.portrait-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #edca8d;
}
.portrait-placeholder > span:first-child { font-size: 2rem; }
</style>
