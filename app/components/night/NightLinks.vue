<script setup lang="ts">
// `go`: buttons, the first one solid unless `solid` is false. `read`: links to the docs.
withDefaults(defineProps<{ links?: { label: string, to: string }[], kind?: 'go' | 'read', solid?: boolean }>(), { links: () => [], kind: 'go', solid: true })
</script>

<template>
  <div :class="kind">
    <SiteNavLink
      v-for="(link, index) in links"
      :key="link.to"
      :link="link"
      :class="{ m: kind === 'go' && solid && index === 0 }"
    />
  </div>
</template>
