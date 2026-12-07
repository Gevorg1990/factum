<script setup lang="ts">
withDefaults(defineProps<{ label?: string; mode?: 'inline' | 'region' | 'navigation' }>(), {
  label: 'Բեռնվում է…',
  mode: 'inline',
})
</script>

<template>
  <div class="site-loader" :class="`site-loader--${mode}`" role="status">
    <span class="site-loader__mark" aria-hidden="true"><i/><b>✦</b></span>
    <span>{{ label }}</span>
  </div>
</template>

<style scoped>
.site-loader {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 16px;
  color: #f5dfac;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
}
.site-loader--region {
  position: absolute;
  z-index: 3;
  inset: 0;
  flex-direction: column;
  background: radial-gradient(ellipse at center, #23304a, #111926 72%);
}
.site-loader--navigation {
  position: fixed;
  z-index: 1000;
  inset-block-end: max(18px, env(safe-area-inset-bottom));
  inset-inline-start: 50%;
  translate: -50% 0;
  width: max-content;
  max-width: calc(100vw - 32px);
  border: 1px solid #8d754c;
  border-radius: 14px;
  background: #121b2b;
  box-shadow: 0 12px 36px #080e1a80;
  pointer-events: none;
}
.site-loader__mark { display: grid; position: relative; flex-shrink: 0; place-items: center; width: 32px; aspect-ratio: 1; }
.site-loader__mark i { position: absolute; inset: 0; border: 1px solid #f5cb6b45; border-block-start-color: #f9d580; border-inline-end-color: #f9d580; border-radius: 50%; animation: loader-orbit 1.25s linear infinite; }
.site-loader__mark b { color: #f9d580; font-size: 17px; line-height: 1; }
.site-loader--region .site-loader__mark { width: 60px; }
.site-loader--region .site-loader__mark b { font-size: 28px; }
@keyframes loader-orbit { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .site-loader__mark i { animation: none; } }
</style>
