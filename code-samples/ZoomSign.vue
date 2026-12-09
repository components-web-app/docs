<!-- The Sign component: what editors add to a page -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { useCwaComponent } from '#imports'

const props = defineProps<IriProp>()
const { resource, exposeMeta } = useCwaComponent(props)
defineExpose(exposeMeta)
</script>

<template>
  <p>{{ resource?.data?.text }}</p>
</template>
