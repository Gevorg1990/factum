<script setup lang="ts">
import { checkSonaboConnection } from '~/utils/cmsSpeechClient'
const code = defineModel<string>({ required: true })
defineProps<{ disabled?: boolean }>()
const fieldId = useId()
const status = ref<'idle' | 'checking' | 'ready' | 'failed'>('idle')
const message = ref('')
let active: AbortController | undefined

function reset() {
  active?.abort()
  active = undefined
  status.value = 'idle'
  message.value = ''
}
watch(code, reset, { flush:'sync' })
onBeforeUnmount(reset)

async function check() {
  reset()
  const attempt = new AbortController()
  active = attempt
  status.value = 'checking'
  message.value = 'Ստուգում ենք կապը…'
  try {
    await checkSonaboConnection(code.value, attempt.signal)
    if (attempt.signal.aborted) return
    status.value = 'ready'
    message.value = 'Sonabo-ն միացված է։ Կարող ես սկսել ձայնագրությունը։'
  } catch (error) {
    if (attempt.signal.aborted) return
    status.value = 'failed'
    message.value = error instanceof Error ? error.message : 'Կապը չի հաստատվել։'
  }
}
</script>

<template>
  <div class="connection">
    <label :for="fieldId">Միացման կոդ</label>
    <div class="row">
      <input :id="fieldId" v-model="code" type="password" autocomplete="off" spellcheck="false" :disabled="disabled" maxlength="64" />
      <button type="button" :disabled="disabled || !code.trim() || status === 'checking'" @click="check">Ստուգել կապը</button>
    </div>
    <small>MacBook-ում բացիր Sonabo.command-ը և այստեղ տեղադրիր պատուհանում երևացող կոդը։ Պատուհանը բաց պահիր մինչև ձայնագրության ավարտը։</small>
    <span role="status" :class="status">{{ message }}</span>
  </div>
</template>

<style scoped>
.connection { display:grid; gap:8px; color:#c3d1e6; font-size:13px; min-width:0; }
.row { display:flex; gap:8px; flex-wrap:wrap; }
input { flex:1 1 170px; min-width:0; background:#071123; padding:10px; color:#edf3fd; border:1px solid #38536c; border-radius:8px; }
button { background:#183753; color:#ddedff; border:1px solid #466889; border-radius:8px; padding:9px 14px; cursor:pointer; font:inherit; }
button:disabled { opacity:.55; cursor:default; }
button:hover:enabled { background:#244865; }
small { color:#adc0d8; font-size:12px; line-height:1.6; }
span:empty { display:none; }
.failed { color:#ffb7ae; }
.ready { color:#a1e4be; }
</style>
