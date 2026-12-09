<script setup lang="ts">
import { withBase } from 'ufo'

// A picture from public/images/built-for, already sized.
const props = defineProps<{ src: string, alt: string, width?: number, height?: number }>()
const { baseURL } = useRuntimeConfig().app
const url = computed(() => withBase(`/images/built-for/${props.src}.webp`, baseURL))
</script>

<template>
  <picture>
    <img
      :src="url"
      :alt="alt"
      :width="width"
      :height="height"
      loading="lazy"
      decoding="async"
    >
  </picture>
</template>
