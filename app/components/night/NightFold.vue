<script setup lang="ts">
// The fold at the top of a file: folded, a row saying what's in it; open, a small marker in the gutter
defineProps<{ open: boolean, label: string }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="cb-fold-button"
    :class="{ 'cb-fold-open': open }"
    :aria-expanded="open"
    :aria-label="open ? `Fold the ${label}` : undefined"
    @click="$emit('toggle')"
  >
    <span aria-hidden="true">{{ open ? '⌄' : '›' }}</span><template v-if="!open">
      {{ label }}
    </template>
  </button>
</template>
