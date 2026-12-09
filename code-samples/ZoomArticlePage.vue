<!-- A page template for articles: one template, a page for every article -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
const props = defineProps<IriProp>()
</script>

<template>
  <article>
    <h1>{{ $cwa.resources.pageData.value?.data?.title }}</h1>
    <CwaComponentGroup reference="banner" :location="props.iri" />
    <p>{{ $cwa.resources.pageData.value?.data?.body }}</p>
  </article>
</template>
