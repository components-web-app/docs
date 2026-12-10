<script setup lang="ts">
// A clip plays, then the code takes its place in the same frame. The replay button shows the clip
// again. The code is there from the start, so it shows whenever the clip can't play or is scrolled past.
defineProps<{ clip: string, name?: string }>()
const figure = useTemplateRef('figure')
const film = useTemplateRef('film')
const playing = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let seen: IntersectionObserver | undefined

function start() {
  playing.value = true
  clearTimeout(timer)
  timer = setTimeout(stop, 7000)
}

function stop() {
  clearTimeout(timer)
  playing.value = false
  film.value?.stop()
}

onMounted(() => {
  if (!figure.value) {
    return
  }
  playing.value = !prefersStill()
  let met = false
  seen = new IntersectionObserver((entries) => {
    const ratio = entries.at(-1)?.intersectionRatio ?? 0
    if (ratio >= 0.5 && !met) {
      met = true
      timer = setTimeout(() => film.value?.paused() && stop(), 1800)
    } else if (ratio < 0.15 && met) {
      stop()
    }
  }, { threshold: [0, 0.15, 0.5] })
  seen.observe(figure.value)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  seen?.disconnect()
})
</script>

<template>
  <figure
    ref="figure"
    class="sharp swap"
    :class="{ playing }"
  >
    <HomeFilm
      ref="film"
      :clip="clip"
      :name="name"
      quiet
      @playing="start"
      @ending="playing = false"
      @ended="stop"
    />
    <slot />
  </figure>
</template>
