<script setup lang="ts">
// What CWA includes, popping up round the monitor: five to read, then the rest. The words are in
// content/index.yml. Each one takes the emptiest place left, so a window size always gets the same
// picture. Without JavaScript they're a plain list.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const props = defineProps<{ flood: any }>()

const SECONDS = 7.4
const PHONE_WORDS = 10
const BIG_LOOKS = ['', 'k', 'p', 't', 'k']
const LOOKS = ['', 't', 'p', '', 't', '', 'k']
const BIG_SIZES = [1.25, 1.05, 1, 1, 1.05]
const SIZES = [1.12, 0.95, 1.05, 0.9, 1, 1.08, 0.92]
const TURNS = [-2.5, 2, -1.5, 2.5, -2, 1.5, 2.5]
function pickFrom<T>(list: T[], index: number) {
  return list[index % list.length] as T
}

const bigCount = computed<number>(() => props.flood.big.length)
const words = computed<{ text: string, look: string, delay: string }[]>(() => [
  ...props.flood.big.map((text: string, i: number) => ({ text: text.replace('|', '\n'), look: `big ${pickFrom(BIG_LOOKS, i)}`, delay: `${(0.2 + i * 0.85).toFixed(2)}s` })),
  ...props.flood.rest.map((text: string, i: number) => ({ text, look: pickFrom(LOOKS, i), delay: `${(4.6 + 2.3 * Math.pow(i / (props.flood.rest.length - 1), 0.7)).toFixed(2)}s` }))
])

const section = useTemplateRef('section')
const stage = useTemplateRef('stage')
const list = useTemplateRef('list')
const laid = ref(false)
const calm = ref(false)
const run = ref<'' | 'wait' | 'run' | 'run hold'>('')
const state = ref<'play' | 'pause' | 'replay'>('play')
const clean: (() => void)[] = []
let begun = false
let since = 0
let left = 0
let timer: ReturnType<typeof setTimeout> | undefined

type Box = [left: number, top: number, right: number, bottom: number]
const hit = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]
// Half the width and height of a word once it's turned
const half = (element: HTMLElement, turn: number): [number, number] => {
  const r = Math.abs(turn) * Math.PI / 180
  const w = element.offsetWidth
  const h = element.offsetHeight
  return [(w * Math.cos(r) + h * Math.sin(r)) / 2, (h * Math.cos(r) + w * Math.sin(r)) / 2]
}
const put = (element: HTMLElement, x: number, y: number, turn: number) => {
  element.style.setProperty('--x', `${x - element.offsetWidth / 2}px`)
  element.style.setProperty('--y', `${y - element.offsetHeight / 2}px`)
  element.style.setProperty('--r', `${turn}deg`)
}

async function lay() {
  if (!laid.value) {
    laid.value = true
    await nextTick()
  }
  const image = stage.value?.querySelector('img')
  if (!stage.value || !list.value || !image) {
    return
  }
  const items = [...list.value.children] as HTMLElement[]
  const W = stage.value.clientWidth
  const H = stage.value.clientHeight
  const narrow = matchMedia(NARROW).matches
  const few = W < 600

  // The monitor, in the middle
  const screenW = narrow ? Math.min(W * (few ? 0.6 : 0.56), H * 0.6) : Math.min(W * 0.36, H * 0.82)
  const screenH = screenW * 0.645
  const cx = W / 2
  const cy = H * (narrow ? 0.46 : 0.41)
  const k = screenW / 875
  Object.assign(image.style, { width: `${1920 * k}px`, height: `${1200 * k}px`, left: `${cx - 963 * k}px`, top: `${cy - 600 * k}px` })

  // The five big ones have set places
  const side = (W - screenW) / 2
  const edge = narrow ? W * 0.045 : Math.max(20, side * 0.07)
  const bigSize = narrow ? Math.min(W * (few ? 0.062 : 0.052), H * 0.05) : Math.min(side * 0.098, H * 0.078)
  const places: [x: number, y: number, turn: number][] = narrow
    ? [[W * 0.27, H * 0.085, -4], [W * 0.71, H * 0.135, 3], [W * 0.27, H * 0.72, 3], [W * 0.7, H * 0.82, -3], [W * 0.37, H * 0.93, -2]]
    : [[side * 0.46, H * 0.2, -4], [W - side * 0.48, H * 0.25, 3], [side * 0.5, H * 0.62, 3], [W - side * 0.5, H * 0.67, -3], [W * 0.5, H * 0.87, -2]]
  // Kept clear: the screen, the button, the lamp
  const taken: Box[] = [
    [cx - screenW * 0.515, cy - screenH * 0.53, cx + screenW * 0.515, cy + screenH * 0.53],
    [W - (narrow ? 56 : 76), H - 54, W, H],
    [cx + screenW * 0.5, cy + screenH * 0.08, cx + screenW * 0.63, cy + screenH * 0.5]
  ]
  items.slice(0, bigCount.value).forEach((element, i) => {
    const [px, py, turn] = pickFrom(places, i)
    element.style.fontSize = `${bigSize * pickFrom(BIG_SIZES, i)}px`
    const [a, b] = half(element, turn)
    const x = Math.max(edge + a, Math.min(W - edge - a, px))
    const y = Math.max(b + 2, Math.min(H - b - 2, py))
    put(element, x, y, turn)
    taken.push([x - a, y - b, x + a, y + b])
  })

  // The rest, as large as they can be with none touching
  const small = items.slice(bigCount.value)
  const used = few ? small.slice(0, PHONE_WORDS) : small
  small.forEach((element, i) => element.classList.toggle('off', few && i >= PHONE_WORDS))
  for (let size = bigSize * (few ? 0.82 : 0.74); size > 9; size *= 0.965) {
    used.forEach((element, i) => element.style.fontSize = `${size * pickFrom(SIZES, i)}px`)
    const spots = place(used.map((element, i) => half(element, pickFrom(TURNS, i))), [...taken], size)
    if (spots) {
      used.forEach((element, i) => put(element, ...spots[i]!, pickFrom(TURNS, i)))
      return
    }
  }

  function place(sizes: [number, number][], boxes: Box[], size: number) {
    const spots: [number, number][] = []
    const gap = size * 0.3
    const widestFirst = sizes.map((_, i) => i).sort((a, b) => sizes[b]![0] - sizes[a]![0])
    for (const i of widestFirst) {
      const [a, b] = sizes[i]!
      let best = -1
      let spot: [number, number] | undefined
      for (let u = 0; u <= 70; u++) {
        for (let v = 0; v <= 60; v++) {
          const x = edge * 0.6 + a + (W - edge * 1.2 - 2 * a) * u / 70
          const y = b + 2 + (H - 2 * b - 4) * v / 60
          const box: Box = [x - a - gap, y - b - gap, x + a + gap, y + b + gap]
          if (boxes.some(other => hit(box, other))) {
            continue
          }
          let room = 1e9
          for (const other of boxes) {
            room = Math.min(room, Math.hypot(Math.max(0, other[0] - box[2], box[0] - other[2]), Math.max(0, other[1] - box[3], box[1] - other[3]) * 1.6))
          }
          room = Math.min(room, size * 1.1) + size * 0.6 * (1 - Math.hypot((x - cx) / W, (y - cy) / H))
          if (room > best) {
            best = room
            spot = [x, y]
          }
        }
      }
      if (!spot) {
        return
      }
      boxes.push([spot[0] - a, spot[1] - b, spot[0] + a, spot[1] + b])
      spots[i] = spot
    }
    return spots
  }
}

async function start() {
  if (!begun || state.value === 'replay') {
    begun = true
    left = SECONDS * 1000
    // Taking the class off and on again restarts the animations
    run.value = 'wait'
    await nextTick()
    void section.value?.offsetWidth
  }
  run.value = 'run'
  state.value = 'pause'
  since = performance.now()
  timer = setTimeout(() => state.value = 'replay', left)
}
function toggle() {
  if (state.value !== 'pause') {
    return start()
  }
  clearTimeout(timer)
  left -= performance.now() - since
  run.value = 'run hold'
  state.value = 'play'
}

onMounted(() => {
  if (!stage.value) {
    return
  }
  calm.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  const size = new ResizeObserver(() => lay())
  size.observe(stage.value)
  clean.push(() => size.disconnect())
  document.fonts.ready.then(lay)
  if (!calm.value) {
    run.value = 'wait'
    clean.push(onceNear(stage.value, () => {
      if (!begun) {
        timer = setTimeout(() => begun || start(), 200)
      }
    }, { threshold: 0.6 }))
  }
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  clean.forEach(stop => stop())
})
</script>

<template>
  <section
    ref="section"
    class="flood"
    :class="run"
  >
    <div>
      <NightHtml
        as="h2"
        :html="flood.title"
      />
      <NightLinks :links="flood.links" />
    </div>
    <div
      ref="stage"
      class="stage"
      :class="{ laid }"
    >
      <HomeStill
        name="empty"
        :alt="flood.alt"
      />
      <ul
        ref="list"
        aria-label="What CWA includes"
      >
        <li
          v-for="word in words"
          :key="word.text"
          :class="word.look"
          :style="{ '--d': word.delay }"
        >
          {{ word.text }}
        </li>
      </ul>
      <HomePlayButton
        v-if="!calm"
        :state="state"
        @click="toggle"
      />
    </div>
  </section>
</template>
