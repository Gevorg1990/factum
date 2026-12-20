<script setup lang="ts">
import { searchExcerpt } from '~/utils/searchMeta'
const route=useRoute()
const rows=await usePublishedContent<{title:string;text:string}>('PAGE',[],{key:String(route.params.key)})
const page=rows[0]
if(!page)throw createError({statusCode:404,statusMessage:'Էջը չի գտնվել'})
useSeoMeta({ title: page.title + ' — COGNITIO', description: searchExcerpt(page.text) || page.title })
</script>
<template><main class="shell py-10"><article class="panel"><h1 class="heading">{{page.title}}</h1><p class="mt-6 whitespace-pre-wrap leading-8">{{page.text}}</p></article></main></template>
