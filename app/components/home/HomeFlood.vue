<script setup lang="ts">
// What CWA includes, landing all round the heading in four sizes, then dimming. The words are in
// content/index.yml. Each takes the nearest free place to the heading in its own
// direction, so a window size always gets the same picture. Without JavaScript they're a plain list.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const props = defineProps<{ flood: any }>()

const SECONDS = 3.7
const SLOW = 5
const MIN_FONT = 12
const BIG_TURNS = [-2, 1.5, -1]
const TURNS = [-2, 1.5, 0, 2, -1.5, 0, 1]
// Where the first words go, in degrees round the heading
const WIDE = [-118, -58, 95, 35, -155, 145, -20, -90, 160]
const TALL = [-110, -70, 90, 65, -125, 130, 50, -50, 110]
function pickFrom<T>(list: T[], index: number) {
  return list[index % list.length] as T
}

// The first words land one by one, the rest in a rush
const words = computed(() => {
  const all = ['big', 'large', 'medium', 'small'].flatMap((size, tier) =>
    (props.flood[size] as string[]).map(text => ({ text: text.replace('|', '\n'), tier })))
  return all.map((word, i) => ({
    ...word,
    delay: `${(i < SLOW ? i * 0.28 : 1.36 + 1.28 * Math.pow((i - SLOW) / Math.max(1, all.length - SLOW - 1), 0.7)).toFixed(2)}s`,
    turn: word.tier ? pickFrom(TURNS, i) : pickFrom(BIG_TURNS, i)
  }))
})

const section = useTemplateRef('section')
const middle = useTemplateRef('middle')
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
type Spot = [x: number, y: number]
const hit = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

/** A long word on two lines, split at the space nearest its middle */
function twoLines(text: string) {
  const half = text.length / 2
  const [space] = [...text.matchAll(/ /g)].map(match => match.index).sort((a, b) => Math.abs(a - half) - Math.abs(b - half))
  return space ? `${text.slice(0, space)}\n${text.slice(space + 1)}` : text
}

async function lay() {
  // Phones show a list instead
  if (!section.value?.clientWidth) {
    return
  }
  if (!laid.value) {
    laid.value = true
    await nextTick()
  }
  if (!section.value || !middle.value || !list.value) {
    return
  }
  const W = section.value.clientWidth
  const H = section.value.clientHeight
  const few = W < 600
  const tall = W < H * 1.15
  const X = W / 2
  const Y = H / 2
  const edge = few ? 10 : Math.max(18, W * 0.018)
  const pad = few ? 4 : W * 0.008
  const scales = few ? [1, 0.85, 0.78, 0.73] : [1, 0.74, 0.54, 0.44]
  const fontOf = (tier: number, size: number) => Math.max(MIN_FONT, size * scales[tier]!)

  // Kept clear: the heading and its button, and the play button
  const top = section.value.getBoundingClientRect().top
  const centre = middle.value.getBoundingClientRect()
  const margin = parseFloat(getComputedStyle(middle.value).fontSize) * (few ? 1.1 : 2.2)
  const keep: Box[] = [
    [X - centre.width / 2 - margin, centre.top - top - margin, X + centre.width / 2 + margin, centre.bottom - top + margin],
    [W - 70, H - 52, W, H]
  ]

  // Half of each word's width and height once it's turned, at a font size of 1px
  const items = ([...list.value.children] as HTMLElement[]).map((element, i) => ({ element, ...words.value[i]! }))
  for (const { element, text, tier } of items) {
    element.textContent = few && tier && text.length > 19 ? twoLines(text) : text
    element.style.fontSize = '100px'
  }
  const sizes = items.map(({ element, turn }) => {
    const r = Math.abs(turn) * Math.PI / 180
    const w = element.offsetWidth
    const h = element.offsetHeight
    return [(w * Math.cos(r) + h * Math.sin(r)) / 200, (h * Math.cos(r) + w * Math.sin(r)) / 200] as const
  })

  /** A place for every word, or nothing. With `skip`, words there's no room for are left out, but never the big ones. */
  function place(size: number, skip: boolean) {
    const boxes = [...keep]
    const spots: (Spot | undefined)[] = []
    for (const [i, { tier }] of items.entries()) {
      const font = fontOf(tier, size)
      const a = sizes[i]![0] * font
      const b = sizes[i]![1] * font
      // The smallest ones may run off the sides
      const x0 = tier === 3 ? a * 0.3 : edge + a
      const y0 = b + 2
      const way = i < WIDE.length ? pickFrom(tall ? TALL : WIDE, i) * Math.PI / 180 : i * 2.39996
      const gap = font * (tier ? 0.3 : 0.22) + pad * 0.4
      let best = 1e9
      let spot: Spot | undefined
      for (let u = 0; u <= 56; u++) {
        for (let v = 0; v <= 44; v++) {
          const x = x0 + (W - 2 * x0) * u / 56
          const y = y0 + (H - 2 * y0) * v / 44
          const dx = (x - X) / X
          const dy = (y - Y) / Y
          const far = (tier === 3 ? Math.abs(1.2 - Math.hypot(dx, dy)) : Math.hypot(dx, dy)) + (1 - Math.cos(Math.atan2(dy, dx) - way)) * (i < WIDE.length ? 0.5 : 0.22)
          if (far >= best) {
            continue
          }
          const box: Box = [x - a - gap, y - b - gap * 0.8, x + a + gap, y + b + gap * 0.8]
          if (!boxes.some(other => hit(box, other))) {
            best = far
            spot = [x, y]
          }
        }
      }
      if (spot) {
        boxes.push([spot[0] - a, spot[1] - b, spot[0] + a, spot[1] + b])
      } else if (!skip || !tier) {
        return
      }
      spots.push(spot)
    }
    return spots
  }

  // As large as they all fit. A small window leaves some out instead of shrinking them too far.
  const heading = parseFloat(getComputedStyle(middle.value.querySelector('h2') ?? middle.value).fontSize)
  const smallest = heading * (few ? 0.45 : 0.35)
  let size = heading * 0.49
  let spots = place(size, false)
  while (!spots && size * 0.96 > smallest) {
    size *= 0.96
    spots = place(size, false)
  }
  spots ??= place(size, true)
  if (spots) {
    const [x0, y0] = keep[0]!
    items.forEach(({ element, tier, turn }, i) => {
      const [x, y] = spots[i] ?? [X, Y]
      element.classList.toggle('off', !spots[i])
      element.style.fontSize = `${fontOf(tier, size)}px`
      const w = element.offsetWidth / 2
      const h = element.offsetHeight / 2
      // --x and --y are its place, --u and --v where it flies from: the edge of the heading
      const near = Math.min(1, (X - x0) / Math.abs(x - X || 1), (Y - y0) / Math.abs(y - Y || 1))
      const at = { '--x': x - w, '--y': y - h, '--u': X - w + (x - X) * near, '--v': Y - h + (y - Y) * near }
      Object.entries(at).forEach(([name, value]) => element.style.setProperty(name, `${value}px`))
      element.style.setProperty('--r', `${turn}deg`)
    })
    return
  }
  // No room at all: back to the plain list
  items.forEach(({ element }) => element.style.removeProperty('font-size'))
  laid.value = false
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
  if (!section.value) {
    return
  }
  calm.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  const size = new ResizeObserver(() => lay())
  size.observe(section.value)
  clean.push(() => size.disconnect())
  document.fonts.ready.then(lay)
  if (!calm.value) {
    run.value = 'wait'
    clean.push(onceNear(section.value, () => begun || start(), { threshold: 0.25 }))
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
    :class="[run, { laid }]"
  >
    <div ref="middle">
      <NightHtml
        as="h2"
        :html="flood.title"
      />
      <NightLinks :links="flood.links" />
    </div>
    <ul
      ref="list"
      aria-label="What CWA includes"
    >
      <li
        v-for="word in words"
        :key="word.text"
        :class="`t${word.tier}`"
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
  </section>
</template>
