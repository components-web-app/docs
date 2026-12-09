<!-- A page template for products: one page for every product's data -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { CwaComponentNames, useCwa } from '#imports'

const props = defineProps<IriProp>()
const $cwa = useCwa()
</script>

<template>
  <main>
    <h1>{{ $cwa.resources.pageData.value?.data?.name }}</h1>
    <p>{{ $cwa.resources.pageData.value?.data?.description }}</p>
    <!-- The product's banner Sign goes here -->
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
  </main>
</template>
