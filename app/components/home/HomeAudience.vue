<script setup lang="ts">
// The end of the home page: a link to each Built for page, then the demo.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
defineProps<{ audience: any }>()
</script>

<template>
  <h2>{{ audience.title }}</h2>
  <div class="who">
    <SiteNavLink
      v-for="item in audience.items"
      :key="item.to"
      :link="{ to: item.to, label: `${item.label} →` }"
    />
  </div>
  <div class="try">
    <NightLinks :links="audience.links" />
    <p>{{ audience.note }}</p>
  </div>
</template>
