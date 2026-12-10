<!-- The product page template: every product's page (/products/…, from its ProductData) uses it -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { CwaComponentNames, defineCwaConfig, useCwa } from '#imports'

defineCwaConfig({ name: 'Product page' })

const props = defineProps<IriProp>()
const $cwa = useCwa()
</script>

<template>
  <main>
    <h1>{{ $cwa.resources.pageData.value?.data?.title }}</h1>
    <p>{{ $cwa.resources.pageData.value?.data?.description }}</p>
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
  </main>
</template>
