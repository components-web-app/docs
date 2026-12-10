<script setup lang="ts">
import { withBase } from 'ufo'

/**
 * A clip from public/clips: `wide`, or `tall` on phones. It plays once when all
 * of it is in view (whenSeen), then keeps its last frame. Its poster is its first frame until then. With reduced motion it
 * shows the last frame and waits for the button, which is named after the clip.
 */
const props = defineProps<{ wide: string, tall: string, label: string, name: string }>()
const PHONE = '(max-width: 700px)'
const { baseURL } = useRuntimeConfig().app
const video = useTemplateRef('video')
const file = ref(props.wide)
const state = ref<'play' | 'pause' | 'replay'>('play')
// Its first frame until it has played to the end, so starting doesn't jump back from the last frame; after
// that, and with reduced motion, its last frame
const played = ref(false)
const poster = computed(() => withBase(`/clips/${file.value}-${played.value ? 'end' : 'start'}.webp`, baseURL))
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
      class="cwa-play pp"
      :state="state"
      :name="name"
      @click="toggle"
    />
  </figure>
</template>
