<template>
  <main class="shop-window">
    <CwaComponentGroup
      reference="heading"
      :location="iri"
      :allowed-components="[CwaComponentNames.Sign]"
      :max-components="1"
    />
  </main>
</template>

<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

defineProps<IriProp>()
</script>
