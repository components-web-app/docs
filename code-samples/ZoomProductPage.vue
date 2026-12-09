<!-- A page template: /cheeses uses it, and so does every product's page -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { CwaComponentNames, useCwa } from '#imports'

const props = defineProps<IriProp>()
const $cwa = useCwa()
</script>

<template>
  <main>
    <template v-if="$cwa.resources.pageData.value">
      <h1>{{ $cwa.resources.pageData.value.data?.name }}</h1>
      <p>{{ $cwa.resources.pageData.value.data?.description }}</p>
    </template>
    <template v-else>
      <h1>{{ $cwa.resources.page.value?.data?.title }}</h1>
      <p>Cut to order, from Georgia and beyond.</p>
    </template>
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
