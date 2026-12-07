<script setup lang="ts">
const { isLoading } = useLoadingIndicator({ throttle: 180 })
</script>

<template>
  <Transition name="navigation-loader">
    <SiteLoader v-if="isLoading" mode="navigation" label="Էջը բեռնվում է…" />
  </Transition>
</template>

<style scoped>
.navigation-loader-enter-active, .navigation-loader-leave-active { transition: opacity 160ms ease; }
.navigation-loader-enter-from, .navigation-loader-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .navigation-loader-enter-active, .navigation-loader-leave-active { transition: none; }
}
</style>
