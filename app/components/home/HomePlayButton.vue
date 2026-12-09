<script setup lang="ts">
// `name` says which clip, for a page with more than one
const props = defineProps<{ state: 'play' | 'pause' | 'replay', name?: string }>()
const ICONS = {
  play: 'M5 3l12 7-12 7z',
  pause: 'M4 3h4v14H4zM12 3h4v14h-4z',
  replay: 'M10 4V1L5 5l5 4V6a5 5 0 1 1-5 5H3a7 7 0 1 0 7-7z'
}
const label = computed(() => {
  const action = ({ play: 'Play', pause: 'Pause', replay: 'Replay' })[props.state]
  return props.name ? `${action}: ${props.name}` : action
})
// There's nothing to play without JavaScript
const ready = ref(false)
onMounted(() => ready.value = true)
</script>

<template>
  <button
    v-if="ready"
    type="button"
    :aria-label="label"
  >
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
    ><path :d="ICONS[state]" /></svg>
  </button>
</template>
