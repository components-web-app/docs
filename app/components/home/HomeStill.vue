<script setup lang="ts">
import { withBase } from 'ufo'

// A picture from public/clips in the shape that suits the window. Clips with a last frame (`end`)
// show that one to visitors who prefer less motion.
const props = defineProps<{ name: string, tall?: string, end?: boolean, showEnd?: boolean, alt?: string, eager?: boolean }>()
const { baseURL } = useRuntimeConfig().app
const url = (name: string) => withBase(`/clips/${name}${props.showEnd ? '-end' : ''}.webp`, baseURL)
const last = (name: string) => withBase(`/clips/${name}-end.webp`, baseURL)
const CALM = '(prefers-reduced-motion: reduce)'
const sources = computed(() => {
  const shapes: [media: string, name: string][] = [[NARROW, `${props.name}-phone`]]
  if (props.tall) {
    shapes.unshift([PHONE, `${props.tall}-tall`])
  }
  return [
    ...props.end ? shapes.map(([media, name]) => ({ media: media.split(', ').map(part => `${CALM} and ${part}`).join(', '), srcset: last(name) })) : [],
    ...shapes.map(([media, name]) => ({
      media,
      srcset: url(name)
    })),
    ...props.end ? [{ media: CALM, srcset: last(`${props.name}-page`) }] : []
  ]
})
</script>

<template>
  <picture>
    <source
      v-for="source in sources"
      :key="source.media"
      :media="source.media"
      :srcset="source.srcset"
    >
    <img
      :src="url(`${name}-page`)"
      :alt="alt ?? ''"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
    >
  </picture>
</template>
