<template><div>
  <h1>
    <LazyCwaUiInlineEdit v-if="$cwa.admin.isEditing"
      :model="title" label="Title" placeholder="Title" />
    <template v-else>{{ resource?.data?.title }}</template>
  </h1>
  <p>
    <LazyCwaUiInlineEdit v-if="$cwa.admin.isEditing"
      :model="intro" label="Intro" placeholder="Intro" />
    <template v-else>{{ resource?.data?.intro }}</template>
  </p>
</div></template>

<script setup lang="ts">
import { toRef } from 'vue'
import type { IriProp } from '#cwa/composables/cwa-resource'
import { defineCwaConfig, useCwaComponent, useCwaResourceModel } from '#imports'

defineCwaConfig({ styles: {
  label: { label: 'Cheese label', classes: 'cheese-label' },
  ticket: { label: 'Price ticket', classes: 'price-ticket' }
} })

const props = defineProps<IriProp>()
const { resource, exposeMeta, $cwa } = useCwaComponent(props)
const title = useCwaResourceModel<string>(toRef(props, 'iri'), 'title')
const intro = useCwaResourceModel<string>(toRef(props, 'iri'), 'intro')
defineExpose(exposeMeta)
</script>
