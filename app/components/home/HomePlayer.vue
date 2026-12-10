<script setup lang="ts">
import { withBase } from 'ufo'
import type { Clip } from '~/utils/clips'

// The clip at the top of the page: it plays by itself while it's in view, over and over, with a pause
// button and a slider. `name` names the button after the clip. `recorded` is the page's note that its
// recordings are real, under the slider, or opposite the button on phones, where there's no slider.
defineProps<{ label: string, name?: string, recorded?: string }>()
const video = useTemplateRef('video')
const film = useTemplateRef('film')
const { baseURL } = useRuntimeConfig().app
const ready = ref(false)
const state = ref<'play' | 'pause'>('play')
const position = ref(0)
let held = false
// Paused by the visitor, so it doesn't start by itself
let stopped = false
let frame = 0
let leave: (() => void) | undefined
let query: MediaQueryList | undefined

function load() {
  const element = video.value
  if (element && !element.getAttribute('src')) {
    element.src = withBase(`/clips/editing-${query?.matches ? 'phone' : 'page'}.mp4`, baseURL)
    element.load()
  }
}
function play() {
  load()
  video.value?.play().catch(() => {})
}
const clip: Clip = {
  get element() {
    return film.value as Element
  },
  play() {
    if (!stopped && !held && video.value?.paused) {
      play()
    }
  },
  pause: () => video.value?.pause()
}
function toggle() {
  stopped = !video.value?.paused
  if (!stopped) {
    onlyClip(clip)
    play()
  } else {
    video.value?.pause()
  }
}
function tick() {
  const element = video.value
  if (element?.duration) {
    position.value = element.currentTime / element.duration
  }
  if (element && !element.paused) {
    frame = requestAnimationFrame(tick)
  }
}
function update() {
  state.value = video.value?.paused ? 'play' : 'pause'
  cancelAnimationFrame(frame)
  tick()
}
function seek(event: Event) {
  const element = video.value
  const to = Number((event.target as HTMLInputElement).value)
  position.value = to
  if (!element) {
    return
  }
  load()
  if (element.duration) {
    element.currentTime = to * element.duration
  } else {
    element.addEventListener('loadedmetadata', () => element.currentTime = to * element.duration, { once: true })
    element.preload = 'auto'
  }
}
function grab() {
  held = !video.value?.paused
  video.value?.pause()
}
function drop() {
  if (held) {
    play()
  }
  held = false
}
function turn() {
  const playing = !video.value?.paused
  video.value?.removeAttribute('src')
  video.value?.load()
  ready.value = false
  if (playing) {
    play()
  }
}

onMounted(() => {
  query = matchMedia(SMALL)
  query.addEventListener('change', turn)
  stopped = prefersStill()
  leave = takeTurns(clip)
})
onBeforeUnmount(() => {
  leave?.()
  query?.removeEventListener('change', turn)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="clip">
    <div class="scr">
      <div
        ref="film"
        class="film"
        role="img"
        :aria-label="label"
      >
        <HomeStill
          name="editing"
          eager
        />
        <video
          ref="video"
          :class="{ ready }"
          muted
          loop
          playsinline
          preload="none"
          tabindex="-1"
          aria-hidden="true"
          @loadeddata="ready = true"
          @play="update"
          @pause="update"
        />
      </div>
    </div>
    <div class="bar">
      <NightRecorded
        v-if="recorded"
        class="rec"
        :text="recorded"
      />
      <input
        type="range"
        min="0"
        max="1"
        step="any"
        :value="position"
        aria-label="Video position"
        @input="seek"
        @pointerdown="grab"
        @pointerup="drop"
        @pointercancel="drop"
      >
      <HomePlayButton
        class="cwa-play"
        :state="state"
        :name="name"
        @click="toggle"
      />
    </div>
  </div>
</template>
