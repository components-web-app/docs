<script setup lang="ts">
// "In development" and the like, beside an item's type. Calm: the warning colour as a thin outline.
defineProps<{ label: string }>()
</script>

<template>
  <span class="ext-badge">{{ label }}</span>
</template>

<style scoped>
.ext-badge {
  display: inline-block;
  padding: 1px 8px;
  border: 1px solid color-mix(in srgb, var(--cwa-warn) 55%, transparent);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  color: var(--cwa-warn);
  vertical-align: 1px;
}
</style>
