<!-- An ordinary page, not a template: /cheeses ("Our cheeses"). Its title, then a sign and links to the products -->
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
    <CwaComponentGroup
      reference="signs"
      :location="props.iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
    <nav>
      <CwaComponentGroup
        reference="links"
        :location="props.iri"
        :allowed-components="[CwaComponentNames.NavigationLink]"
      />
    </nav>
  </main>
</template>
