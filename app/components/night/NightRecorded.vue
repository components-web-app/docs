<script setup lang="ts">
// A quiet line under a page's first clip, opposite its play button, saying the clips are real recordings.
// The words are in each page's yml (`recorded`); the parent places the line.
defineProps<{ text: string }>()
</script>

<template>
  <p class="cwa-recorded">
    {{ text }}
  </p>
</template>

<style>
/* Doubled to win over a page's own paragraph rules */
.cwa-recorded.cwa-recorded {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: none;
  min-height: 44px;
  margin-block: 0;
  font: 13px/1.35 'DM Sans', system-ui, sans-serif;
  letter-spacing: .01em;
  color: var(--cwa-muted);
  text-wrap: pretty;
}
/* A small recording light */
.cwa-recorded.cwa-recorded::before {
  content: "";
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--cwa-teal);
  opacity: .8;
}
</style>
