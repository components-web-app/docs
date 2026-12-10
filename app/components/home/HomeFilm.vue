<script setup lang="ts">
import { withBase } from 'ufo'
import type { Clip } from '~/utils/clips'

/**
 * A clip that loads when it gets near, plays once when most of it is in view, then keeps its last
 * frame. Its still picture is in the HTML, so there's something to see without JavaScript. Only the
 * shape the window needs is downloaded: `<clip>-page`, `<clip>-phone`, or `<tall>-tall` on phones held upright.
 * `quiet` is for the ones HomeCode.vue plays over the code: there's nothing to announce.
 */
// `name` names the button after the clip
const props = defineProps<{ clip: string, tall?: string, label?: string, name?: string, quiet?: boolean }>()
const emit = defineEmits<{ playing: [], ending: [], ended: [] }>()

const film = useTemplateRef('film')
const video = useTemplateRef('video')
const { baseURL } = useRuntimeConfig().app
const ready = ref(false)
const state = ref<'play' | 'pause' | 'replay'>('play')
const done = ref(false)
// The visitor paused it, so it doesn't start by itself again
let held = false
let still = false
let timer: ReturnType<typeof setTimeout> | undefined
const clean: (() => void)[] = []

const file = () => {
  if (props.tall && matchMedia(TALL).matches) {
    return `${props.tall}-tall`
  }
  return `${props.clip}-${matchMedia(SMALL).matches ? 'phone' : 'page'}`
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
    onlyClip(seat)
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

// Played by the page once it has been nearest the middle for a moment
const seat: Clip = {
  get element() {
    return film.value as Element
  },
  play() {
    if (!done.value && !held && video.value?.paused) {
      timer ??= setTimeout(() => {
        timer = undefined
        play()
      }, 200)
    }
  },
  pause() {
    clearTimeout(timer)
    timer = undefined
    video.value?.pause()
  }
}

function watchFilm() {
  if (!film.value || still) {
    return
  }
  clean.push(onceNear(film.value, load))
  clean.push(takeTurns(seat))
}

onMounted(() => {
  still = prefersStill()
  if (still) {
    done.value = true
  }
  for (const query of [SMALL, TALL].map(media => matchMedia(media))) {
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
  // Back to the start, without playing by itself again
  stop: () => {
    held = true
    if (video.value && !video.value.ended) {
      seat.pause()
      if (video.value.currentTime) {
        video.value.currentTime = 0
      }
    }
  }
})
</script>

<template>
  <div
    ref="film"
    class="film"
    :role="quiet ? undefined : 'img'"
    :aria-label="label"
    :aria-hidden="quiet || undefined"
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
      @playing="emit('playing')"
      @error="emit('ended')"
      @pause="update"
      @ended="end"
      @timeupdate="time"
    />
  </div>
  <HomePlayButton
    class="cwa-play"
    :state="state"
    :name="name"
    @click="toggle"
  />
</template>
