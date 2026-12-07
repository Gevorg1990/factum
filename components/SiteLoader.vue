<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <div class="site-loader" role="status">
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
  position: absolute;
  z-index: 3;
  inset: 0;
  flex-direction: column;
  background: radial-gradient(ellipse at center, #23304a, #111926 72%);
}
.site-loader__mark { display: grid; position: relative; flex-shrink: 0; place-items: center; width: 60px; aspect-ratio: 1; }
.site-loader__mark i { position: absolute; inset: 0; border: 1px solid #f5cb6b45; border-block-start-color: #f9d580; border-inline-end-color: #f9d580; border-radius: 50%; animation: loader-orbit 1.25s linear infinite; }
.site-loader__mark b { color: #f9d580; font-size: 28px; line-height: 1; }
@keyframes loader-orbit { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .site-loader__mark i { animation: none; } }
</style>
