<!-- A page template: decides which components a page allows -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
const props = defineProps<IriProp>()
</script>

<template>
  <main>
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
  </main>
</template>
