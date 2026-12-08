import {computed,onMounted,onUnmounted,watch} from 'vue'

export const entrancePuzzles=['letter','compass','key'] as const
export const hiddenBookKey='key:book'
export const hiddenHallKey='key:hall'
export {hallKeyBookId} from '../../shared/chamberProgress'
export const chamberClues={
 book:{symbol:'☾',text:'Առաջին հետքը թողել եմ լուսնի տակ։'},
 article:{symbol:'✦',text:'Երկրորդ հետքը գտիր աստղի լույսի տակ։'},
 history:{symbol:'☉',text:'Երրորդ հետքը թողել եմ արևի կնիքի վրա։'},
} as const

type ChamberState={
 account:string
 flags:string[]
 pending:string[]
 loaded:boolean
 loading:boolean
 saving:boolean
 error:boolean
}
const initialState=(account=''):ChamberState=>({account,flags:[],pending:[],loaded:false,loading:false,saving:false,error:false})

export function useChamberProgress(){
 const {user}=useAuth()
 const progress=useState('chamber-server-progress',()=>initialState())
 const current=(state:ChamberState)=>progress.value===state&&user.value?.id===state.account
 const ready=computed(()=>current(progress.value)&&progress.value.loaded)
 const error=computed(()=>current(progress.value)&&progress.value.error)
 const has=(flag:string)=>current(progress.value)&&progress.value.flags.includes(flag)
 function accountState(){
  const account=user.value?.id??''
  if(progress.value.account!==account)progress.value=initialState(account)
  return progress.value
 }
 async function sync(){
  const state=accountState()
  if(!state.account||state.loading||state.saving)return
  state.error=false
  if(!state.loaded){
   state.loading=true
   try{
    const {flags}=await $fetch<{flags:string[]}>('/api/account/chamber-progress')
    if(!current(state))return
    state.flags=[...new Set([...flags,...state.pending])]
    state.loaded=true
   }catch{state.error=true;return}
   finally{state.loading=false}
  }
  if(!current(state)||!state.pending.length)return
  state.saving=true
  try{
   while(current(state)&&state.pending.length){
    const flags=state.pending.slice(0,50)
    await $fetch('/api/account/chamber-progress',{method:'PUT',body:{flags}})
    state.pending=state.pending.slice(flags.length)
   }
  }catch{state.error=true}
  finally{state.saving=false}
 }
 function grant(flag:string){
  const state=accountState()
  if(!state.account||has(flag))return false
  state.flags.push(flag)
  state.pending.push(flag)
  void sync()
  return true
 }
 let stopWatching:(()=>void)|undefined
 onMounted(()=>{
  stopWatching=watch(()=>user.value?.id,()=>void sync(),{immediate:true})
  window.addEventListener('online',sync)
 })
 onUnmounted(()=>{
  stopWatching?.()
  window.removeEventListener('online',sync)
 })
 return {has,grant,ready,error,sync}
}
