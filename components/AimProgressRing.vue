<script setup lang="ts">
defineProps<{ progress:number }>()
</script>

<template>
 <svg class="aim-progress-ring" viewBox="0 0 20 20" aria-hidden="true">
  <circle cx="10" cy="10" r="8.5" fill="none" stroke="#142436" stroke-width="3"/>
  <circle v-if="progress>0" cx="10" cy="10" r="8.5" fill="none" stroke="#ffd066" stroke-width="2.5"
   pathLength="100" :stroke-dasharray="`${progress*100} 100`" transform="rotate(-90 10 10)"/>
 </svg>
</template>

<style scoped>
.aim-progress-ring{position:absolute;left:50%;top:50%;width:20px;height:20px;transform:translate(-50%,-50%);pointer-events:none}
</style>
