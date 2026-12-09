<script setup lang="ts">
// One link in the header, phone menu or footer. A component of its own because vue-tsc loses
// a v-for's variables inside a link component bound to them.
defineProps<{
  link: { label: string, to: string, note?: string, target?: string }
  note?: boolean
}>()
</script>

<template>
  <NuxtLink
    :to="linkTo(link.to)"
    :target="link.target"
  >
    {{ link.label }}<small v-if="note && link.note">{{ link.note }}</small>
  </NuxtLink>
</template>
