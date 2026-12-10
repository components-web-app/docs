<script setup lang="ts">
import { withBase } from 'ufo'

/**
 * A clip from public/clips: `wide`, or `tall` on phones. It plays once when all
 * of it is in view (whenSeen), then keeps its last frame. Its still is its first frame until then. With reduced motion it
 * shows the last frame and waits for the button, which is named after the clip.
 * The still is a picture under the video, not its poster: the HTML can choose the shape by media query, so a phone
 * never shows the wide still first and swaps it once the page takes over. The video shows once it has a frame.
 * `recorded` is a page's note that its clips are real recordings, under the clip opposite the button.
 */
const props = defineProps<{ wide: string, tall: string, label: string, name: string, recorded?: string }>()
const PHONE = '(max-width: 700px)'
const CALM = '(prefers-reduced-motion: reduce)'
const { baseURL } = useRuntimeConfig().app
const video = useTemplateRef('video')
const file = ref(props.wide)
const state = ref<'play' | 'pause' | 'replay'>('play')
const ready = ref(false)
// Its first frame until it has played to the end, so starting doesn't jump back from the last frame; after
// that, and with reduced motion, its last frame
const played = ref(false)
const still = (name: string, end: boolean) => withBase(`/clips/${name}-${end ? 'end' : 'start'}.webp`, baseURL)
let held = false
let done = false
let stop: (() => void) | undefined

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
  played.value = true
  show()
}

onMounted(() => {
  file.value = matchMedia(PHONE).matches ? props.tall : props.wide
  held = prefersStill()
  played.value = held
  const element = video.value
  if (!element) {
    return
  }
  stop = whenSeen(element, () => {
    if (!held && !done) {
      go()
    }
  }, () => {
    if (!element.paused) {
      element.pause()
    }
  })
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <figure class="clip">
    <picture>
      <source
        :media="`${CALM} and ${PHONE}`"
        :srcset="still(tall, true)"
      >
      <source
        :media="CALM"
        :srcset="still(wide, true)"
      >
      <source
        :media="PHONE"
        :srcset="still(tall, played)"
      >
      <img
        :src="still(wide, played)"
        alt=""
      >
    </picture>
    <video
      ref="video"
      :class="{ ready }"
      muted
      playsinline
      preload="none"
      :aria-label="label"
      @loadeddata="ready = true"
      @play="show"
      @pause="show"
      @ended="end"
    />
    <HomePlayButton
      class="cwa-play pp"
      :state="state"
      :name="name"
      @click="toggle"
    />
    <NightRecorded
      v-if="recorded"
      class="rec"
      :text="recorded"
    />
  </figure>
</template>
