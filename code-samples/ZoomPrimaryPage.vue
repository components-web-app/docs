<!-- An ordinary page, not a template: /cheeses ("Our cheeses"). Its title and intro, then a sign and a card for each cheese -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { CwaComponentNames, defineCwaConfig, useCwa } from '#imports'

defineCwaConfig({ name: 'Primary page' })

const props = defineProps<IriProp>()
const $cwa = useCwa()
</script>

<template>
  <main>
    <h1>{{ $cwa.resources.page.value?.data?.title }}</h1>
    <p>{{ $cwa.resources.page.value?.data?.metaDescription }}</p>
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
    <CwaComponentGroup
      reference="cheeses"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Card]"
    />
  </main>
</template>
