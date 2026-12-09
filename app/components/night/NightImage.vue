<script setup lang="ts">
import { withBase } from 'ufo'

// A picture from public/images/built-for, already sized. `phone` swaps in the -p crop on phones.
const props = defineProps<{ src: string, alt: string, width?: number, height?: number, phone?: boolean }>()
const { baseURL } = useRuntimeConfig().app
const url = (name: string) => withBase(`/images/built-for/${name}.webp`, baseURL)
const main = computed(() => url(props.src))
</script>

<template>
  <picture>
    <source
      v-if="phone"
      media="(max-width:700px)"
      :srcset="url(`${src}-p`)"
      width="780"
      height="1240"
    >
    <img
      :src="main"
      :alt="alt"
      :width="width"
      :height="height"
      loading="lazy"
      decoding="async"
    >
  </picture>
</template>
