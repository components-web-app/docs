<!-- A page template: which components a page allows, for plain pages and every product -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

defineCwaConfig({
  name: 'Product page',
})

const props = defineProps<IriProp>()
</script>

<template>
  <main class="mx-auto max-w-3xl px-6 py-10">
    <template v-if="$cwa.resources.pageData.value">
      <h1>{{ $cwa.resources.pageData.value.data?.name }}</h1>
      <p>{{ $cwa.resources.pageData.value.data?.description }}</p>
    </template>
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
  </main>
</template>
