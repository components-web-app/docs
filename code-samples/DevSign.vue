<!-- The Sign component: what editors add to a page -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

const props = defineProps<IriProp>()
const { resource, exposeMeta } = useCwaComponent(props)
const text = useCwaResourceModel<string>(toRef(props, 'iri'), 'text')
defineExpose(exposeMeta)
</script>

<template>
  <p class="c-sign">
    <CwaUiInlineText
      :model="text"
      label="Sign"
      placeholder="Type the sign"
    >
      {{ resource?.data?.text }}
    </CwaUiInlineText>
  </p>
</template>
