<script setup lang="ts">
import { withBase } from 'ufo'

/**
 * A clip from public/clips: `wide`, or `tall` on phones. It plays once when half
 * of it is in view, then keeps its last frame, which is also its poster. With reduced motion it
 * shows the last frame and waits for the button, which is named after the clip.
 */
const props = defineProps<{ wide: string, tall: string, label: string, name: string }>()
const PHONE = '(max-width: 700px)'
const { baseURL } = useRuntimeConfig().app
const video = useTemplateRef('video')
const file = ref(props.wide)
const state = ref<'play' | 'pause' | 'replay'>('play')
const poster = computed(() => withBase(`/clips/${file.value}-end.webp`, baseURL))
let held = false
let done = false
let observer: IntersectionObserver | undefined

function go() {
  const element = video.value
  if (!element) {
    return
  }
  if (!element.getAttribute('src')) {
    element.src = withBase(`/clips/${file.value}.mp4`, baseURL)
  }
  if (done) {
    element.currentTime = 0
    done = false
  }
  element.play().catch(() => {})
}

function show() {
  const element = video.value
  state.value = element && !element.paused ? 'pause' : done ? 'replay' : 'play'
}

function toggle() {
  if (video.value?.paused) {
    held = false
    go()
  } else {
    held = true
    video.value?.pause()
  }
}

function end() {
  done = true
  show()
}

onMounted(() => {
  file.value = matchMedia(PHONE).matches ? props.tall : props.wide
  held = prefersStill()
  const element = video.value
  if (!element) {
    return
  }
  observer = new IntersectionObserver((entries) => {
    if (entries.at(-1)?.isIntersecting) {
      if (!held && !done) {
        go()
      }
    } else if (!element.paused) {
      element.pause()
    }
  }, { threshold: 0.5 })
  observer.observe(element)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <figure class="clip">
    <video
      ref="video"
      muted
      playsinline
      preload="none"
      :poster="poster"
      :aria-label="label"
      @play="show"
      @pause="show"
      @ended="end"
    />
    <HomePlayButton
      class="pp"
      :state="state"
      :name="name"
      @click="toggle"
    />
  </figure>
</template>
