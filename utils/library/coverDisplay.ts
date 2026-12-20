import {ref,watch,computed} from 'vue'
import {imageVariant} from '../imageSources'

type Cover = {src?:string; mode?:'hover'|'panel'; preview?:string}

// The hall already has a tiny copy of each cover. Keep it visible while a
// sharper image loads and cancel the upgrade when passing over another book.
export function useCoverDisplay(props:Cover) {
  const requested = ref<string>()
  const ready = ref(false)
  if (props.mode) {
    watch(() => [props.src,props.preview,props.mode] as const, ([src,preview,mode],_,onCleanup) => {
      ready.value = false
      const url = src && mode ? imageVariant(src,mode==='hover' ? 160 : 320) : src
      if (mode!=='hover' || !preview) {
        requested.value = url
        return
      }
      requested.value = undefined
      const timer = setTimeout(() => { requested.value = url },110)
      onCleanup(() => clearTimeout(timer))
    }, {immediate:true})
  }
  function failed() {
    if (requested.value!==props.src) requested.value = props.src
    else if (props.preview) requested.value = undefined
  }
  const detail = computed(() => props.mode ? requested.value : props.src)
  return {detail,ready,failed}
}
