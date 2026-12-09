<!-- The Sign's tab in the admin: one field for its text -->
<script setup lang="ts">
import { useCwaResourceManagerTab } from '#imports'

const { exposeMeta } = useCwaResourceManagerTab({ name: 'Text' })
defineExpose(exposeMeta)
</script>

<template>
  <CwaUiManagerTab>
    <CwaUiInput field="text" label="Text" />
  </CwaUiManagerTab>
</template>
