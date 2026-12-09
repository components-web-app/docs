<script setup lang="ts">
// What's in the box: the stack as one static diagram, drawn wide and tall (phones). Point at,
// tab to or tap a part to light it and its lines and read about it below. The copy is in
// content/built-for/developers.yml (stack).
interface Part { title: string, sub: string, where: string, text: string, setup?: string, code?: string }
const props = defineProps<{
  parts: Record<string, Part>
  labels: { included: string, yours: string, choice: string }
}>()

type Pt = [number, number]
type Id = 'browser' | 'caddy' | 'souin' | 'franken' | 'mercure' | 'nuxt' | 'symfony' | 'media' | 'postgres'
interface Rect { x: number, y: number, w: number, h: number }
interface Layout {
  key: 'wide' | 'tall'
  viewBox: string
  compact: boolean
  radius: number
  head: { len: number, half: number }
  device: { cx: number, top: number, size: number, label: number }
  rects: Record<Id, Rect>
  caddyLabel: Pt
  groups: { x: number, x2: number, y: number, label: string }[]
  paths: Record<string, Pt[]>
}

// Which parts each line joins. Two heads wherever the caller gets something back; one only for
// a push that gets nothing back but an acknowledgement (the API publishing to Mercure).
const EDGES: Record<string, { from: Id, to: Id, both?: boolean }> = {
  bs: { from: 'browser', to: 'souin', both: true },
  bm: { from: 'browser', to: 'mercure', both: true },
  bv: { from: 'browser', to: 'media', both: true },
  sn: { from: 'souin', to: 'nuxt', both: true },
  sf: { from: 'souin', to: 'franken', both: true },
  fy: { from: 'franken', to: 'symfony', both: true },
  yd: { from: 'symfony', to: 'postgres', both: true },
  yv: { from: 'symfony', to: 'media', both: true },
  ym: { from: 'symfony', to: 'mercure' }
}
const KIND: Partial<Record<Id, 'device' | 'store'>> = { browser: 'device', media: 'store', postgres: 'store' }
const ORDER: Id[] = ['browser', 'caddy', 'souin', 'franken', 'mercure', 'nuxt', 'symfony', 'media', 'postgres']
const linesOf = (id: Id) => Object.keys(EDGES).filter(e => id === 'caddy'
  ? ['souin', 'franken', 'mercure'].some(n => EDGES[e]!.from === n || EDGES[e]!.to === n)
  : EDGES[e]!.from === id || EDGES[e]!.to === id)

// Wide: one scale of 32 and 64. Tiles 232 x 120, 64 apart; Caddy's frame 32 out from its tiles
// on every side. Columns read left to right: the browser, Caddy, CWA, your choice. The lower right
// (x 616-992, y 480-704) is kept free of lines: a part's words appear there.
const T = { w: 232, h: 120 }
const S = { w: 112, h: 64 }
// Tall: Caddy's three tiles in a row, 28 apart with 20 inside the frame, then CWA, then your choice
const tT = { w: 94, h: 80 }
const tC = { w: 160, h: 112 }
const tS = { w: 104, h: 56 }
const LAYOUTS: Layout[] = [
  {
    key: 'wide',
    viewBox: '0 0 992 704',
    compact: false,
    radius: 10,
    head: { len: 10, half: 5.5 },
    device: { cx: 112, top: 156, size: 104, label: 296 },
    rects: {
      browser: { x: 48, y: 148, w: 128, h: 160 },
      caddy: { x: 232, y: 128, w: 296, h: 552 },
      souin: { x: 264, y: 160, ...T },
      franken: { x: 264, y: 344, ...T },
      mercure: { x: 264, y: 528, ...T },
      nuxt: { x: 560, y: 160, ...T },
      symfony: { x: 560, y: 344, ...T },
      media: { x: 856, y: 188, ...S },
      postgres: { x: 856, y: 372, ...S }
    },
    caddyLabel: [264, 128],
    groups: [
      { x: 232, x2: 792, y: 40, label: 'included' },
      { x: 856, x2: 968, y: 40, label: 'choice' }
    ],
    paths: {
      bs: [[176, 220], [264, 220]],
      bm: [[112, 320], [112, 588], [264, 588]],
      bv: [[112, 148], [112, 88], [912, 88], [912, 188]],
      sn: [[496, 220], [560, 220]],
      sf: [[380, 280], [380, 344]],
      fy: [[496, 404], [560, 404]],
      yd: [[792, 404], [856, 404]],
      yv: [[792, 372], [824, 372], [824, 220], [856, 220]],
      ym: [[592, 464], [592, 588], [496, 588]]
    }
  },
  {
    key: 'tall',
    viewBox: '0 0 416 488',
    compact: true,
    radius: 8,
    head: { len: 8, half: 4.5 },
    device: { cx: 91, top: 6, size: 64, label: 88 },
    rects: {
      browser: { x: 51, y: 2, w: 80, h: 94 },
      caddy: { x: 24, y: 128, w: 378, h: 120 },
      souin: { x: 44, y: 148, ...tT },
      franken: { x: 166, y: 148, ...tT },
      mercure: { x: 288, y: 148, ...tT },
      nuxt: { x: 44, y: 280, ...tC },
      symfony: { x: 224, y: 280, ...tC },
      media: { x: 72, y: 424, ...tS },
      postgres: { x: 252, y: 424, ...tS }
    },
    caddyLabel: [166, 128],
    groups: [],
    paths: {
      bs: [[91, 100], [91, 148]],
      bm: [[125, 40], [335, 40], [335, 148]],
      bv: [[57, 40], [10, 40], [10, 452], [72, 452]],
      sn: [[91, 228], [91, 280]],
      sf: [[138, 188], [166, 188]],
      fy: [[242, 228], [242, 280]],
      ym: [[335, 280], [335, 228]],
      yd: [[304, 392], [304, 424]],
      yv: [[242, 392], [242, 408], [124, 408], [124, 424]]
    }
  }
]

// ---- Geometry: orthogonal lines with rounded bends and solid heads whose tips meet the parts
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const unit = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]) || 1
  return [v[0] / l, v[1] / l]
}
function rounded(pts: Pt[], r: number) {
  let d = `M${pts[0]![0]} ${pts[0]![1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!
    const a = unit(sub(pts[i - 1]!, p))
    const b = unit(sub(pts[i + 1]!, p))
    const rr = Math.min(r, Math.hypot(...sub(pts[i - 1]!, p)) / 2, Math.hypot(...sub(pts[i + 1]!, p)) / 2)
    d += ` L${p[0] + a[0] * rr} ${p[1] + a[1] * rr} Q${p[0]} ${p[1]} ${p[0] + b[0] * rr} ${p[1] + b[1] * rr}`
  }
  const e = pts[pts.length - 1]!
  return `${d} L${e[0]} ${e[1]}`
}
function arrowHead(pts: Pt[], h: Layout['head']) {
  const e = pts[pts.length - 1]!
  const u = unit(sub(e, pts[pts.length - 2]!))
  const n: Pt = [-u[1], u[0]]
  const b: Pt = [e[0] - u[0] * h.len, e[1] - u[1] * h.len]
  return `M${e[0]} ${e[1]} L${b[0] + n[0] * h.half} ${b[1] + n[1] * h.half} L${b[0] - n[0] * h.half} ${b[1] - n[1] * h.half} Z`
}
// The line stops at the base of its heads
function trim(pts: Pt[], start: boolean, h: Layout['head']) {
  const p = pts.map(q => [...q] as Pt)
  const cut = (i: number, j: number) => {
    const u = unit(sub(p[i]!, p[j]!))
    p[i] = [p[i]![0] - u[0] * (h.len - 1), p[i]![1] - u[1] * (h.len - 1)]
  }
  cut(p.length - 1, p.length - 2)
  if (start) cut(0, 1)
  return p
}
function storePath(r: Rect, ry: number) {
  const rx = r.w / 2
  return {
    body: `M${r.x} ${r.y + ry} A${rx} ${ry} 0 0 1 ${r.x + r.w} ${r.y + ry} V${r.y + r.h - ry} A${rx} ${ry} 0 0 1 ${r.x} ${r.y + r.h - ry} Z`,
    rim: `M${r.x} ${r.y + ry} A${rx} ${ry} 0 0 0 ${r.x + r.w} ${r.y + ry}`
  }
}

const drawn = LAYOUTS.map(L => ({
  ...L,
  lanes: Object.entries(EDGES).map(([id, e]) => {
    const pts = L.paths[id]!
    return { id, d: rounded(trim(pts, !!e.both, L.head), L.radius), heads: [arrowHead(pts, L.head), ...(e.both ? [arrowHead([...pts].reverse(), L.head)] : [])] }
  }),
  stores: Object.fromEntries((['media', 'postgres'] as const).map(id => [id, storePath(L.rects[id], L.compact ? 6 : 8)]))
}))

// ---- State: what's pointed at, focused or tapped
const hover = ref<Id | null>(null)
const focus = ref<Id | null>(null)
const selected = ref<Id | null>(null)
const active = computed(() => hover.value ?? focus.value ?? selected.value)
const litLines = computed(() => active.value ? linesOf(active.value) : [])
const litParts = computed(() => {
  const on = new Set<Id>()
  if (!active.value) return on
  on.add(active.value)
  for (const e of litLines.value) {
    on.add(EDGES[e]!.from)
    on.add(EDGES[e]!.to)
  }
  if (['souin', 'franken', 'mercure'].some(n => on.has(n as Id))) on.add('caddy')
  return on
})
const part = computed(() => active.value ? props.parts[active.value] : undefined)

const card = ref<HTMLElement>()
const PHONE = '(max-width: 700px)'
const descId = useId()
function onPointer(id: Id, enter: boolean, event: PointerEvent) {
  if (event.pointerType === 'touch') return
  if (enter) hover.value = id
  else if (hover.value === id) hover.value = null
}
function onFocus(id: Id, event: FocusEvent) {
  if ((event.target as Element).matches(':focus-visible')) focus.value = id
}
function onBlur(id: Id) {
  if (focus.value === id) focus.value = null
}
async function toggle(id: Id, event: Event) {
  selected.value = selected.value === id ? null : id
  // Phones: the words come in under the diagram; bring them into view, keeping the tapped part on screen
  if (selected.value && card.value && matchMedia(PHONE).matches) {
    await nextTick()
    const tapped = (event.currentTarget as Element).getBoundingClientRect()
    const bottom = card.value.getBoundingClientRect().bottom
    const by = Math.min(bottom - innerHeight + 16, tapped.top - 12)
    if (by > 0) {
      window.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
    return
  }
  // Between phones and the wide layout's room for words, they slide up from the bottom of the screen:
  // keep the tapped part in view above them
  if (selected.value && card.value && matchMedia('(max-width: 1080px)').matches) {
    await nextTick()
    const r = (event.currentTarget as Element).getBoundingClientRect()
    const top = card.value.getBoundingClientRect().top
    if (r.bottom > top - 12) {
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollBy({ top: r.bottom - top + 24, behavior: smooth ? 'smooth' : 'auto' })
    }
  }
}

/*
 * Wide screens: the words sit in the diagram's free lower right, as wide as the room to the window's
 * edge allows, so they stay short. If they'd still run off the bottom of the screen they move up,
 * but never over the part they describe.
 */
const lift = ref(0)
const reach = ref<number>()
async function placeCard() {
  lift.value = 0
  if (!part.value || !card.value || matchMedia('(max-width: 1080px)').matches) {
    reach.value = undefined
    return
  }
  const canvas = card.value.parentElement!.getBoundingClientRect()
  const left = canvas.left + canvas.width * 616 / 992
  reach.value = Math.max(canvas.width * 376 / 992, Math.min(560, innerWidth - left - 24))
  await nextTick()
  const box = card.value.getBoundingClientRect()
  const over = box.bottom - (innerHeight - 16)
  if (over <= 0) {
    return
  }
  const node = card.value.parentElement!.querySelector(`svg.wide [data-node="${active.value}"]`)?.getBoundingClientRect()
  const covers = node && node.right > box.left && node.left < box.right
  const floor = covers ? box.top - (node.bottom + 12) : box.top - canvas.top
  lift.value = Math.max(0, Math.min(over, floor))
}
watch(active, () => nextTick(placeCard))
const cardStyle = computed(() => reach.value ? { width: `${reach.value}px`, translate: `0 ${-lift.value}px` } : undefined)

function onKey(id: Id, event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    toggle(id, event)
  }
}
const onEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') selected.value = null
}
onMounted(() => document.addEventListener('keydown', onEscape))
onBeforeUnmount(() => document.removeEventListener('keydown', onEscape))

const label = (id: Id) => {
  const p = props.parts[id]!
  return `${p.title}: ${p.sub}${p.code ? `. ${p.code}` : ''}`
}
const DESKTOP = 'M2.25 5.25a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3h-3v.257c0 .597.237 1.17.659 1.591l.621.622a.75.75 0 0 1-.53 1.28h-9a.75.75 0 0 1-.53-1.28l.621-.622a2.25 2.25 0 0 0 .659-1.59V18h-3a3 3 0 0 1-3-3zm1.5 0v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5'
</script>

<template>
  <div
    class="dev-stack"
    :class="{ focused: !!active }"
  >
    <div
      class="dev-stack-canvas"
      @click="selected = null"
    >
      <svg
        v-for="L in drawn"
        :key="L.key"
        :class="L.key"
        :viewBox="L.viewBox"
        role="group"
        aria-label="The parts of a CWA site. Each part is a button that describes it."
      >
        <g
          v-for="gr in L.groups"
          :key="gr.label"
          aria-hidden="true"
        >
          <text
            class="group-label"
            :x="gr.x"
            :y="gr.y"
          >{{ (gr.label === 'included' ? labels.included : labels.choice).toUpperCase() }}</text>
          <path
            class="group-rule"
            :d="`M${gr.x} ${gr.y + 12} H${gr.x2}`"
          />
        </g>

        <template
          v-for="id in ORDER"
          :key="id"
        >
          <!-- the lines go over Caddy's frame and under every tile -->
          <g
            v-if="id === 'souin'"
            aria-hidden="true"
          >
            <g
              v-for="lane in L.lanes"
              :key="lane.id"
              class="lane"
              :class="{ on: litLines.includes(lane.id) }"
            >
              <path
                class="base"
                :d="lane.d"
              />
              <path
                v-for="(h, i) in lane.heads"
                :key="i"
                class="head"
                :d="h"
              />
            </g>
          </g>
          <g
            class="node"
            :class="[`node-${KIND[id] ?? 'tile'}`, { on: litParts.has(id), lead: active === id }]"
            :data-node="id"
            tabindex="0"
            role="button"
            :aria-pressed="selected === id"
            :aria-label="label(id)"
            :aria-describedby="`${descId}-${id}`"
            @pointerenter="onPointer(id, true, $event)"
            @pointerleave="onPointer(id, false, $event)"
            @focus="onFocus(id, $event)"
            @blur="onBlur(id)"
            @click.stop="toggle(id, $event)"
            @keydown="onKey(id, $event)"
          >
            <template v-if="id === 'caddy'">
              <rect
                class="box frame"
                :x="L.rects.caddy.x"
                :y="L.rects.caddy.y"
                :width="L.rects.caddy.w"
                :height="L.rects.caddy.h"
              />
              <!-- the name set into the frame's top edge, so the padding stays equal on all four sides -->
              <rect
                class="name-gap"
                :x="L.caddyLabel[0] - 8"
                :y="L.caddyLabel[1] - 2"
                :width="L.compact ? 54 : 66"
                height="4"
              />
              <text
                class="title caddy-t"
                :x="L.caddyLabel[0]"
                :y="L.caddyLabel[1] + 6"
              >{{ parts.caddy!.title }}</text>
            </template>
            <template v-else-if="KIND[id] === 'device'">
              <rect
                class="hit"
                :x="L.rects[id].x"
                :y="L.rects[id].y"
                :width="L.rects[id].w"
                :height="L.rects[id].h"
              />
              <svg
                class="device"
                :x="L.device.cx - L.device.size / 2"
                :y="L.device.top"
                :width="L.device.size"
                :height="L.device.size"
                viewBox="0 0 24 24"
              >
                <path
                  fill="currentColor"
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  :d="DESKTOP"
                />
              </svg>
              <text
                class="title"
                :x="L.device.cx"
                :y="L.device.label"
                text-anchor="middle"
              >{{ parts[id]!.title }}</text>
            </template>
            <template v-else-if="KIND[id] === 'store'">
              <path
                class="store"
                :d="L.stores[id as 'media' | 'postgres']!.body"
              />
              <path
                class="rim"
                :d="L.stores[id as 'media' | 'postgres']!.rim"
              />
              <text
                class="store-t"
                :x="L.rects[id].x + L.rects[id].w / 2"
                :y="L.rects[id].y + L.rects[id].h / 2 + (L.compact ? 8 : 9)"
                text-anchor="middle"
              >{{ parts[id]!.title }}</text>
            </template>
            <template v-else>
              <rect
                class="box"
                :x="L.rects[id].x"
                :y="L.rects[id].y"
                :width="L.rects[id].w"
                :height="L.rects[id].h"
              />
              <text
                class="title"
                :x="L.rects[id].x + (L.compact ? 8 : 20)"
                :y="L.rects[id].y + (L.compact ? 28 : 36)"
              >{{ parts[id]!.title }}</text>
              <text
                class="sub"
                :x="L.rects[id].x + (L.compact ? 8 : 20)"
                :y="L.rects[id].y + (L.compact ? 48 : 60)"
              >{{ parts[id]!.sub }}</text>
              <template v-if="parts[id]!.code">
                <rect
                  class="chip"
                  :x="L.rects[id].x + (L.compact ? 8 : 20)"
                  :y="L.rects[id].y + L.rects[id].h - (L.compact ? 34 : 48)"
                  :width="L.rects[id].w - (L.compact ? 16 : 40)"
                  :height="L.compact ? 26 : 28"
                />
                <text
                  class="chip-t"
                  :x="L.rects[id].x + (L.compact ? 16 : 30)"
                  :y="L.rects[id].y + L.rects[id].h - (L.compact ? 17 : 30)"
                >{{ parts[id]!.code }}</text>
              </template>
            </template>
            <rect
              class="ring"
              :x="L.rects[id].x - 5"
              :y="L.rects[id].y - 5"
              :width="L.rects[id].w + 10"
              :height="L.rects[id].h + 10"
            />
          </g>
        </template>
      </svg>

      <!-- A part's words: in the diagram's free corner on wide screens, from the bottom of the screen on tablets,
           and under the diagram on phones.
           Screen readers get the same words through each part's aria-describedby. -->
      <div
        ref="card"
        class="dev-stack-card"
        :class="{ shown: !!part, choice: active === 'media' || active === 'postgres' }"
        :style="cardStyle"
        aria-hidden="true"
        @click.stop
      >
        <template v-if="part">
          <div class="kicker">
            {{ part.where }}
          </div>
          <h3>{{ part.title }}</h3>
          <p>{{ part.text }}</p>
          <p
            v-if="part.setup"
            class="setup"
          >
            {{ part.setup }}
          </p>
        </template>
      </div>

      <div
        class="dev-stack-legend"
        aria-hidden="true"
      >
        <span><i class="swatch incl" />{{ labels.included }}</span>
        <span><i class="swatch yours" />{{ labels.yours }}</span>
        <span><i class="swatch choice" />{{ labels.choice }}</span>
      </div>
    </div>

    <div class="sr-only">
      <p
        v-for="id in ORDER"
        :id="`${descId}-${id}`"
        :key="id"
      >
        {{ parts[id]!.where }}. {{ parts[id]!.text }}{{ parts[id]!.setup ? ` ${parts[id]!.setup}` : '' }}
      </p>
    </div>
  </div>
</template>
