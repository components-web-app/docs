<script setup lang="ts">
// `go`: buttons, the first one solid. `read`: links to the docs.
withDefaults(defineProps<{ links?: { label: string, to: string }[], kind?: 'go' | 'read' }>(), { links: () => [], kind: 'go' })
</script>

<template>
  <div :class="kind">
    <SiteNavLink
      v-for="(link, index) in links"
      :key="link.to"
      :link="link"
      :class="{ m: kind === 'go' && index === 0 }"
    />
  </div>
</template>
