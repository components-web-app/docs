<script setup lang="ts">
import { withBase } from 'ufo'

/**
 * A clip that loads when it gets near, plays once when most of it is in view, then keeps its last
 * frame. Its still picture is in the HTML, so there's something to see without JavaScript. Only the
 * shape the window needs is downloaded: `<clip>-page`, `<clip>-phone`, or `<tall>-tall` on phones.
 * `desk` is the one HomeDesk.vue plays over the code: no button, and nothing to announce.
 */
const props = defineProps<{ clip: string, tall?: string, label?: string, tallLabel?: string, desk?: boolean }>()
const emit = defineEmits<{ ending: [], ended: [] }>()

const film = useTemplateRef('film')
const video = useTemplateRef('video')
const { baseURL } = useRuntimeConfig().app
const ready = ref(false)
const state = ref<'play' | 'pause' | 'replay'>('play')
const done = ref(false)
const phone = ref(false)
const text = computed(() => phone.value && props.tallLabel ? props.tallLabel : props.label)
// The visitor paused it, so it doesn't start by itself again
let held = false
let still = false
let timer: ReturnType<typeof setTimeout> | undefined
const clean: (() => void)[] = []

const file = () => {
  if (props.tall && matchMedia(PHONE).matches) {
    return `${props.tall}-tall`
  }
  return `${props.clip}-${matchMedia(`${NARROW}, ${PHONE}`).matches ? 'phone' : 'page'}`
}

function load() {
  const element = video.value
  if (element && !element.getAttribute('src') && film.value?.getClientRects().length) {
    element.src = withBase(`/clips/${file()}.mp4`, baseURL)
    element.load()
  }
}

function play() {
  load()
  video.value?.play().catch(() => {})
}

function update() {
  const element = video.value
  if (element) {
    state.value = element.ended ? 'replay' : element.paused ? 'play' : 'pause'
  }
}

function toggle() {
  held = !video.value?.paused
  if (held) {
    video.value?.pause()
  } else {
    play()
  }
}

function time() {
  const element = video.value
  if (element?.duration && element.currentTime > element.duration - 0.8) {
    emit('ending')
  }
}

function end() {
  done.value = true
  update()
  emit('ended')
}

// Turned or resized into the other layout: take the other shape of the clip
function turn() {
  phone.value = matchMedia(PHONE).matches
  const element = video.value
  if (!element?.getAttribute('src')) {
    return
  }
  element.removeAttribute('src')
  element.load()
  ready.value = false
  held = done.value
  state.value = done.value ? 'replay' : 'play'
  if (!done.value && !still) {
    load()
  }
}

function watchFilm() {
  if (!film.value || still) {
    return
  }
  clean.push(onceNear(film.value, load))
  const seen = new IntersectionObserver((entries) => {
    clearTimeout(timer)
    const ratio = entries.at(-1)?.intersectionRatio ?? 0
    if (ratio >= 0.6 && !done.value && !held) {
      timer = setTimeout(play, 200)
    } else if (ratio < 0.15) {
      video.value?.pause()
    }
  }, { threshold: [0, 0.15, 0.6] })
  seen.observe(film.value)
  clean.push(() => seen.disconnect())
}

onMounted(() => {
  still = prefersStill()
  if (still) {
    done.value = true
  }
  phone.value = matchMedia(PHONE).matches
  for (const query of [NARROW, PHONE].map(media => matchMedia(media))) {
    query.addEventListener('change', turn)
    clean.push(() => query.removeEventListener('change', turn))
  }
  // Nothing but the top clip downloads until the visitor scrolls
  if (scrollY > 0) {
    watchFilm()
  } else {
    addEventListener('scroll', watchFilm, { once: true, passive: true })
    clean.push(() => removeEventListener('scroll', watchFilm))
  }
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  clean.forEach(run => run())
})

defineExpose({
  paused: () => video.value?.paused ?? true,
  stop: () => {
    held = true
  }
})
</script>

<template>
  <div
    ref="film"
    class="film"
    :class="{ desk }"
    :role="desk ? undefined : 'img'"
    :aria-label="text"
    :aria-hidden="desk || undefined"
  >
    <HomeStill
      :name="clip"
      :tall="tall"
      :show-end="done"
      end
    />
    <video
      ref="video"
      :class="{ ready }"
      muted
      playsinline
      preload="none"
      tabindex="-1"
      aria-hidden="true"
      @loadeddata="ready = true"
      @play="update"
      @pause="update"
      @ended="end"
      @timeupdate="time"
    />
  </div>
  <HomePlayButton
    v-if="!desk"
    :state="state"
    @click="toggle"
  />
</template>
