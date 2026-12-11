<template><div>
  <h1>
    <CwaUiInlineText :model="title" label="Title" placeholder="Title">
      {{ resource?.data?.title }}
    </CwaUiInlineText>
  </h1>
  <p>
    <CwaUiInlineText :model="intro" label="Intro" placeholder="Intro">
      {{ resource?.data?.intro }}
    </CwaUiInlineText>
  </p>
</div></template>

<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

defineCwaConfig({ styles: {
  label: { label: 'Cheese label', classes: 'cheese-label' },
  ticket: { label: 'Price ticket', classes: 'price-ticket' }
} })

const props = defineProps<IriProp>()
const { resource, exposeMeta } = useCwaComponent(props)
const iri = toRef(props, 'iri')
const title = useCwaResourceModel<string>(iri, 'title')
const intro = useCwaResourceModel<string>(iri, 'intro')
defineExpose(exposeMeta)
</script>
