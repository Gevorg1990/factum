<script setup lang="ts">
import {chamberClues,useChamberProgress} from '~/utils/library/chamberProgress'
const props=defineProps<{place:keyof typeof chamberClues}>()
const {has,grant}=useChamberProgress()
const clue=computed(()=>chamberClues[props.place])
function collect(){
 grant('clue:'+props.place)
}
</script>

<template>
 <aside v-if="has('door')" class="trace">
  <button type="button" :aria-expanded="has('clue:'+place)" aria-label="Ուսումնասիրել լուսանցքի նշանը" @click="collect">{{clue.symbol}}</button>
  <span v-if="has('clue:'+place)">{{clue.text}}</span>
 </aside>
</template>

<style scoped>
.trace{display:flex;gap:12px;align-items:center;margin-block:10px;color:inherit;font-size:.85em}
.trace button{min-width:44px;min-height:44px;background:transparent;color:inherit;border:1px solid currentColor;border-radius:50%;font-size:18px}
</style>
