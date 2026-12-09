<!-- A link: in the header, or on a page. Editors add, order and edit them -->
<script setup lang="ts">
import { computed } from 'vue'
import type { IriProp } from '#cwa/composables/cwa-resource'
import { useCwaComponent, useRoute } from '#imports'

const props = defineProps<IriProp>()
const { resource, exposeMeta } = useCwaComponent(props)
const route = useRoute()
// Active on its own page, and on the pages under it
const isActive = computed(() => {
  const url = resource.value?.data?.url
  return url === route.path || (!!url && url !== '/' && route.path.startsWith(`${url}/`))
})
defineExpose(exposeMeta)
</script>

<template>
  <CwaLink
    :to="resource?.data?.url"
    :data-active="isActive || undefined"
  >
    {{ resource?.data?.label }}
  </CwaLink>
</template>
