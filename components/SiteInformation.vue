<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <main class="shell site-information">
    <h1 class="heading">{{ title }}</h1>
    <div class="panel information-content">
      <slot />
    </div>
  </main>
</template>

<style scoped>
.site-information {
  max-width: 840px;
  padding-block: clamp(24px, 5vw, 52px);
}
.information-content {
  padding: clamp(20px, 4vw, 36px);
  line-height: 1.75;
  overflow-wrap: anywhere;
}
.information-content :deep(section + section) {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid #889bc64d;
}
.information-content :deep(h2) {
  margin-bottom: 6px;
  font-size: 17px;
  font-weight: 750;
}
.information-content :deep(p + p) { margin-top: 12px; }
.information-content :deep(a) {
  text-decoration: underline;
  text-underline-offset: .2em;
}
.information-content :deep(a:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 4px;
}
</style>
