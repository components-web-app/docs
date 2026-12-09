<script setup lang="ts">
// The links to the docs, last in a section
defineProps<{ links?: { label: string, to: string }[] }>()
</script>

<template>
  <p
    v-if="links?.length"
    class="docs"
  >
    <SiteNavLink
      v-for="link in links"
      :key="link.to"
      :link="link"
    />
  </p>
</template>
