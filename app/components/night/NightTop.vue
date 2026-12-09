<script setup lang="ts">
/**
 * The marketing pages' hero: a section with the smoke that follows the pointer behind its words.
 * The smoke is decoration: its own chunk, only for a mouse, and not for visitors who ask for less motion.
 */
const BackgroundParticles = defineAsyncComponent(() => import('~/components/home/BackgroundParticles.vue'))
const smoke = ref(false)
onMounted(() => {
  smoke.value = !matchMedia('(prefers-reduced-motion: reduce)').matches && !matchMedia('(pointer: coarse)').matches
})
</script>

<template>
  <section class="top dev-top">
    <ClientOnly>
      <BackgroundParticles
        v-if="smoke"
        class="dev-smoke"
      />
    </ClientOnly>
    <div class="wrap">
      <slot />
    </div>
  </section>
</template>
