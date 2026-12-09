<!-- A page template for ordinary pages: editors write /cheeses, its text, signs and links -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { CwaComponentNames, useCwa } from '#imports'

const props = defineProps<IriProp>()
const $cwa = useCwa()
</script>

<template>
  <main>
    <h1>{{ $cwa.resources.page.value?.data?.title }}</h1>
    <CwaComponentGroup
      reference="intro"
      :location="props.iri"
    />
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
    <CwaComponentGroup
      reference="links"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.NavigationLink]"
    />
  </main>
</template>
