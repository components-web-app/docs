<script setup lang="ts">
const props = defineProps<{ file: string }>()
const ICONS: Record<string, [name: string, colour: string]> = {
  php: ['i-simple-icons-php', '#8993be'],
  vue: ['i-simple-icons-vuedotjs', '#41b883'],
  css: ['i-simple-icons-css', '#a98bd6']
}
const icon = computed(() => ICONS[props.file.split('.').pop() ?? ''] ?? ['i-heroicons-command-line', '#b3aca2'] as const)
</script>

<template>
  <UIcon
    :name="icon[0]"
    class="cb-icon"
    :style="{ color: icon[1] }"
  />
</template>
