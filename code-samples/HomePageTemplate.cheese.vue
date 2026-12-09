<template>
  <div>
    <div class="c-hero">
      <div class="c-hero-image">
        <CwaComponentGroup
          reference="image"
          :location="iri"
          :allowed-components="[{ component: CwaComponentNames.Image, ui: ['Banner'] }]"
          :max-components="1"
        />
      </div>
      <PageHeading size="large">
        <CwaComponentGroup
          reference="heading"
          :location="iri"
          :allowed-components="[CwaComponentNames.Title]"
          :max-components="1"
        />
        <div class="c-buttons flex flex-wrap gap-3">
          <CwaComponentGroup
            reference="buttons"
            :location="iri"
            :allowed-components="[{ component: CwaComponentNames.NavigationLink, ui: ['Button'] }]"
            :max-components="2"
          />
        </div>
      </PageHeading>
    </div>
    <div class="c-container c-content c-stack">
      <CwaComponentGroup
        reference="primary"
        :location="iri"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { CwaComponentNames, defineCwaConfig } from '#imports'

defineCwaConfig({ name: 'Home Page' })

defineProps<IriProp>()
</script>
