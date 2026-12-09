<script setup lang="ts">
import { withBase } from 'ufo'

// A picture from public/images/built-for, by its file name: `name.webp`, or `name` with its extension.
const props = defineProps<{ src: string, alt: string, width?: number, height?: number }>()
const { baseURL } = useRuntimeConfig().app
const url = computed(() => withBase(`/images/built-for/${props.src.includes('.') ? props.src : `${props.src}.webp`}`, baseURL))
</script>

<template>
  <img
    :src="url"
    :alt="alt"
    :width="width"
    :height="height"
    loading="lazy"
    decoding="async"
  >
</template>
