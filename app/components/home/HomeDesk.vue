<script setup lang="ts">
// The desk shot plays once where the code goes, then the code takes its place. If the clip can't
// play, the code shows anyway.
const figure = useTemplateRef('figure')
const desk = useTemplateRef('desk')
const playing = ref(false)
const clean: (() => void)[] = []

function end() {
  playing.value = false
  desk.value?.stop()
}

onMounted(() => {
  if (!figure.value || prefersStill() || matchMedia(PHONE).matches) {
    return
  }
  playing.value = true
  clean.push(onceNear(figure.value, () => {
    const timers = [setTimeout(() => desk.value?.paused() && end(), 2500), setTimeout(end, 7000)]
    clean.push(() => timers.forEach(clearTimeout))
  }, { threshold: 0.5 }))
})
onBeforeUnmount(() => clean.forEach(run => run()))
</script>

<template>
  <figure
    ref="figure"
    class="sharp open"
    :class="{ playing }"
  >
    <slot />
    <HomeFilm
      ref="desk"
      clip="desk"
      desk
      @ending="playing = false"
      @ended="end"
    />
  </figure>
</template>
