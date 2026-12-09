<script setup lang="ts">
import { withBase } from 'ufo'

// One link in the footer's directory. A file the server makes (llms.txt) is a plain link, so the
// router doesn't try to open it as a page; other websites get the new-tab treatment from the plugin.
const props = defineProps<{ link: { label: string, to: string } }>()
const { baseURL } = useRuntimeConfig().app
const file = computed(() => /\.txt$/.test(props.link.to))
</script>

<template>
  <a
    v-if="file"
    :href="withBase(link.to, baseURL)"
  >{{ link.label }}</a>
  <NuxtLink
    v-else
    :to="linkTo(link.to)"
  >
    {{ link.label }}
  </NuxtLink>
</template>
