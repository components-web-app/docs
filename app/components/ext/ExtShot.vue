<script setup lang="ts">
// A theme's screenshot, 16:10, or a quiet placeholder while it's still to come (`needed` in content/extensions.yml).
defineProps<{ shot?: { src?: string, alt?: string, needed?: string }, name: string }>()
</script>

<template>
  <figure class="ext-shot">
    <PromoImg
      v-if="shot?.src"
      :src="shot.src"
      :alt="shot.alt ?? ''"
      :width="1440"
      :height="900"
    />
    <div
      v-else
      class="ext-shot-none"
    >
      <span>{{ shot?.alt ? `Screenshot to come: ${shot.alt}.` : `A screenshot of ${name} is on its way.` }}</span>
    </div>
  </figure>
</template>

<style scoped>
.ext-shot {
  margin: 0;
  aspect-ratio: 16 / 10;
  border: 1px solid var(--cwa-line-strong);
  background: var(--cwa-panel);
  overflow: hidden;
}
.ext-shot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ext-shot-none {
  display: grid;
  place-items: center;
  height: 100%;
  padding: 16px;
  background: repeating-linear-gradient(135deg, transparent 0 14px, rgb(255 236 214 / .025) 14px 15px);
  font-size: 14px;
  color: var(--cwa-dim);
  text-align: center;
}
</style>
