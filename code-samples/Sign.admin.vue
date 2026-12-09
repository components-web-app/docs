<template>
  <CwaUiManagerTab>
    <CwaUiInput field="title" label="Title" />
    <CwaUiInput field="intro" label="Intro" />
  </CwaUiManagerTab>
</template>

<script setup lang="ts">
const { exposeMeta } = useCwaResourceManagerTab({ name: 'Sign' })
defineExpose(exposeMeta)
</script>
