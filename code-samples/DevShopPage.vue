<!-- A page template: decides which components a page allows -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

defineCwaConfig({
  name: 'Shop page',
})

const props = defineProps<IriProp>()
</script>

<template>
  <main class="mx-auto max-w-3xl px-6 py-10">
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
  </main>
</template>
