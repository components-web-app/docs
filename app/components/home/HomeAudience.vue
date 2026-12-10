<script setup lang="ts">
// The end of the home page: a link to each Built for page, with its line from the header's Built for menu, then the demo.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const props = defineProps<{ audience: any }>()
const links = computed(() => props.audience.items.map((item: { label: string, to: string }) => ({
  to: item.to,
  label: `${item.label} →`,
  note: builtForLinks.find(link => link.to === item.to)?.note
})))
</script>

<template>
  <NightHtml
    as="h2"
    :html="audience.title"
  />
  <div class="who">
    <SiteNavLink
      v-for="link in links"
      :key="link.to"
      :link="link"
      note
    />
  </div>
  <div class="try">
    <NightLinks :links="audience.links" />
    <p>{{ audience.note }}</p>
  </div>
</template>
