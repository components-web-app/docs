<script setup lang="ts">
// The words are in content/standalone/compare.md, and the table's in utils/comparison.ts.
definePageMeta({ colorMode: 'dark' })
const { data: page } = await useAsyncData('standalone-/compare', () => queryCollection('standalone').path('/compare').first())
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}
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
const links = [{ label: 'Try it live', to: 'demo' }, { label: 'Get started', to: START_PATH }]
</script>

<template>
  <div
    v-if="page"
    class="night-page compare-page"
  >
    <header>
      <h1>{{ page.title }}</h1>
      <p>{{ page.description }}</p>
      <NightLinks :links="links" />
    </header>
    <ContentRenderer :value="page" />
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/compare.css"></style>
