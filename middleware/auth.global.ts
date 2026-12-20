const publicPages = new Set(['/login', '/contact', '/privacy', '/terms'])

export default defineNuxtRouteMiddleware(async to=>{
  if(publicPages.has(to.path.replace(/\/$/, ''))||to.path.startsWith('/__nuxt'))return
  if(import.meta.dev&&!to.path.startsWith('/admin'))return
  const {refresh,user,ready}=useAuth()
  let account
  try{
    account=import.meta.client&&useNuxtApp().isHydrating&&ready.value ? user.value : await refresh()
  }catch{throw createError({statusCode:503,statusMessage:'Մուտքի ծառայությունն անհասանելի է․ փորձիր կրկին։'})}
  if(!account)return navigateTo({path:'/login',query:{next:to.fullPath}},{replace:true})
  if(to.path.startsWith('/admin')&&!['ADMIN','EDITOR'].includes(account.role)){
    return navigateTo({path:'/login',query:{next:to.fullPath}},{replace:true})
  }
})
