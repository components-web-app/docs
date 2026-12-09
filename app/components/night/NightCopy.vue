<script setup lang="ts">
const props = defineProps<{ text: string }>()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
  } catch {
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => copied.value = false, 1600)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button
    type="button"
    class="cb-copy"
    aria-live="polite"
    @click="copy"
  >
    {{ copied ? 'Copied' : 'Copy' }}
  </button>
</template>
