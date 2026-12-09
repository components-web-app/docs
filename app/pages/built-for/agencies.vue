<script setup lang="ts">
// The copy is in content/built-for/agencies.yml.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/built-for/agencies')
useSeoMeta({
  title: page.value.title,
  ogTitle: page.value.title,
  description: page.value.description,
  ogDescription: page.value.description
})
defineOgImage('Docs.satori', {
  title: page.value.title,
  description: page.value.description
})
</script>

<template>
  <NightAudience :page="page" />
</template>
