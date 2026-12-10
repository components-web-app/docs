<script setup lang="ts">
import { withBase } from 'ufo'

// Copy from content/ that may hold <em>, <code>, links or a [[fact]] (utils/facts.ts). Links to this site get the version's base
// path, and open without a full page load.
const props = withDefaults(defineProps<{ html?: string, as?: string }>(), { html: '', as: 'span' })
// Passed on by hand: a functional root only takes class, style and listeners, so an id or tabindex would be lost
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const router = useRouter()
const { baseURL } = useRuntimeConfig().app
const out = computed(() => props.html.replace(/href="(\/[^"]*)"/g, (_, path) => `href="${withBase(path, baseURL)}"`))

function open(event: MouseEvent) {
  const link = (event.target as Element).closest('a')
  if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.origin !== location.origin || link.protocol === 'mailto:') {
    return
  }
  event.preventDefault()
  router.push(link.pathname.replace(baseURL, '/') + link.search + link.hash)
}

// Drawn by hand: Vue leaves v-html on a <component :is> out of the server's HTML
const Html = () => h(props.as, { ...attrs, innerHTML: out.value, onClick: open })
</script>

<template>
  <Html />
</template>
