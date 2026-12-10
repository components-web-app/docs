<script setup lang="ts">
import { withBase } from 'ufo'
import type { CodeSample } from '#shared/code-samples'

/*
 * The hero's picture: Sign.vue on the left, Cheese & Co on the right. A pointer clicks the sign, the text
 * is retyped and the template line that binds it lights up, then Publish now. It loops while it's in
 * view, and stops while the pointer or focus is on it. With less motion asked for it's the last frame.
 * Give `video` and the browser half plays that recording instead (`wide`, or `tall` on phones), recorded on the
 * same beats: the lit lines follow the video's own clock, and pausing pauses it. Or give the default slot,
 * and the frame holds that alone, with none of the above. `recorded` is the page's note that its recordings are
 * real, under the frame opposite the button.
 */
const props = withDefaults(defineProps<{
  sample?: CodeSample
  path?: string
  video?: Record<'wide' | 'tall', { src: string, poster: string }>
  recorded?: string
  copy?: { description: string, site: string, address: string, title: string, before: string, after: string, publish: string, published: string, pause: string, play: string }
}>(), {
  path: 'app/app/cwa/components/Sign/Sign.vue',
  copy: () => ({
    description: 'An editor clicks the chalkboard sign on Cheese & Co’s cheeses page, types “Taste it before you buy it” and publishes it. Beside the page, the line of Sign.vue that binds the sign’s text lights up.',
    site: 'Cheese & Co',
    address: 'localhost/cheeses',
    title: 'Our cheeses',
    before: 'Cheese, cut to order',
    after: 'Taste it before you buy it',
    publish: 'Publish now',
    published: 'Published',
    pause: 'Pause the animation',
    play: 'Play the animation'
  })
})

// Another picture in the frame, from the slot: the loop and the pointer never start
const custom = !!useSlots().default

// The loop, in milliseconds
// The recording's own beats (dev-hero-*.mp4): Edit pressed at 2.1s, typing from 4.4s, Done pressed at 10.3s
const LOOP = 12300
const AT = { move: 1000, click: 2100, select: 3500, type: 4400, key: 75, toPublish: 7400, publish: 8400, done: 10300, reset: 11800 }
const LAST = 9000
const t = ref(0)
// Before a recording's first loop, once: the sign alone, its line lit and a dotted line joining them, held
// long enough to read, then the recording starts and the editor presses Edit
const INTRO = { light: 500, hold: 3000, end: 3500 }
const intro = ref(0)
const introducing = computed(() => !!props.video && intro.value < INTRO.end)
const linking = computed(() => introducing.value && intro.value >= INTRO.light && intro.value < INTRO.hold)
const typed = computed(() => Math.max(0, Math.min(props.copy.after.length, Math.floor((t.value - AT.type) / AT.key))))
const scene = computed(() => {
  const now = t.value
  const editing = now >= AT.click && now < AT.done
  const typing = now >= AT.type && typed.value < props.copy.after.length
  return {
    editing,
    selected: now >= AT.select && now < AT.type,
    text: now < AT.type ? props.copy.before : props.copy.after.slice(0, typed.value),
    typing,
    status: !editing ? undefined : now >= AT.type && now < AT.publish ? 'Draft' : 'Live',
    published: now >= AT.publish && now < AT.done,
    clicking: (now >= AT.click - 150 && now < AT.click + 100) || (now >= AT.publish - 150 && now < AT.publish + 100),
    cursor: now < AT.move ? 'rest' : now < AT.toPublish ? 'sign' : now < AT.done ? 'publish' : 'rest',
    // The line that switches to the editor once edit mode is on; the line that binds the text, while it's
    // typed; and whenever edit mode is off, the line visitors see it through
    lit: introducing.value
      ? (intro.value >= INTRO.light ? 'out' : undefined)
      : now >= AT.click && now < AT.type ? 'editing' : now >= AT.type && now < AT.done ? 'model' : 'out',
    fading: now >= AT.reset
  }
})

// The code: the whole <script setup> folded to one row, so the template's lines, which the picture lights,
// are what the panel shows
const source = computed(() => props.sample?.text.split('\n') ?? [])
const folds = computed(() => {
  const start = source.value.findIndex(line => /^<script/.test(line))
  const end = source.value.findIndex((line, index) => index > start && /^<\/script/.test(line))
  return start >= 0 && end > start ? [{ start, end, label: '<script setup>: the sign’s data, its name and its styles' }] : []
})
const find = (needle: string) => source.value.findIndex(line => line.includes(needle))
const marks = computed(() => ({ editing: find('v-if="$cwa.admin.isEditing"'), model: find(':model="text"'), out: find('{{ resource?.data?.text }}'), from: find('<LazyCwaUiInlineEdit'), to: find('{{ resource?.data?.text }}') }))
const rows = computed(() => (props.sample?.lines ?? []).flatMap((line, index) => {
  if (folds.value.some(at => index > at.start && index <= at.end)) {
    return []
  }
  const fold = folds.value.find(at => index === at.start)
  const lit = scene.value.lit && marks.value[scene.value.lit] === index
  // On phones only the template's few lines show, as a strip
  const near = index >= marks.value.from && index <= marks.value.to
  return [{ line, n: index + 1, folded: !!fold, label: fold?.label, lit, near }]
}))

// A lit line out of the panel's view scrolls into it, within the panel only
const code = useTemplateRef<HTMLElement>('code')
watch(() => scene.value.lit, () => nextTick(() => {
  const panel = code.value
  const row = panel?.querySelector<HTMLElement>('.dh-lit')
  if (!panel || !row) {
    return
  }
  const top = row.offsetTop - panel.offsetTop
  if (top < panel.scrollTop || top + row.offsetHeight > panel.scrollTop + panel.clientHeight) {
    panel.scrollTo({ top: Math.max(0, top - panel.clientHeight / 3), behavior: 'smooth' })
  }
}))

// The introduction's dotted line, from the end of the lit line's text to the sign, measured in the frame
const spot = useTemplateRef<HTMLElement>('spot')
const link = ref<{ d: string, x: number, y: number }>()
function measureLink() {
  const frame = root.value?.getBoundingClientRect()
  const row = code.value?.querySelector<HTMLElement>('.dh-lit')
  const to = spot.value?.getBoundingClientRect()
  if (!frame || !row || !to) {
    return
  }
  const range = document.createRange()
  range.selectNodeContents(row)
  const text = range.getBoundingClientRect()
  const x1 = text.right - frame.left + 10
  const y1 = text.top + text.height / 2 - frame.top
  // Beside the code (wide): to the sign's left edge; above it (phones): up to the sign's foot
  const side = to.left - frame.left > x1
  const x2 = side ? to.left - frame.left : Math.min(to.right - frame.left - 24, Math.max(to.left - frame.left + 24, x1))
  const y2 = side ? to.top + to.height / 2 - frame.top : to.bottom - frame.top
  const d = side
    ? `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`
    : `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`
  link.value = { d, x: x2, y: y2 }
}
watch(linking, on => on && nextTick(() => requestAnimationFrame(measureLink)))

// The pointer goes to the sign, then to Publish now, measured on the screen
const stage = useTemplateRef<HTMLElement>('stage')
const sign = useTemplateRef<HTMLElement>('sign')
const button = useTemplateRef<HTMLElement>('button')
const points = ref<Record<'rest' | 'sign' | 'publish', { x: number, y: number }>>()
function measure() {
  const box = stage.value?.getBoundingClientRect()
  const signBox = sign.value?.getBoundingClientRect()
  if (!box || !signBox) {
    return
  }
  const press = button.value?.getBoundingClientRect()
  points.value = {
    rest: { x: box.width - 40, y: box.height - 30 },
    sign: { x: signBox.left - box.left + Math.min(signBox.width * 0.55, 220), y: signBox.top - box.top + signBox.height / 2 },
    // Publish now, in the manager at the foot of the window, once it's there
    publish: press ? { x: press.left - box.left + press.width / 2, y: press.top - box.top + press.height / 2 } : points.value?.publish ?? { x: box.width - 60, y: box.height - 20 }
  }
}

// Plays while in view, and not while the pointer or focus is on it; the button pauses or plays it for good
const root = useTemplateRef<HTMLElement>('root')
const visible = ref(false)
const over = ref(false)
const chosen = ref<'auto' | 'paused' | 'playing'>('auto')
const paused = computed(() => chosen.value === 'paused' || (chosen.value === 'auto' && over.value))
const still = ref(false)
const playing = computed(() => visible.value && !paused.value && !still.value)
// Measured again as the pointer sets off, as the page shifts when the admin's bar opens
watch(() => scene.value.cursor, () => nextTick(measure))
// The recording, when there is one: wide, or tall in a narrow frame (phones, small tablets), shown whole
const { baseURL } = useRuntimeConfig().app
const film = useTemplateRef<HTMLVideoElement>('film')
const shape = ref<'wide' | 'tall'>()
// The tall recording below this width; the same query picks the server-rendered first frame
const TALL = '(max-width: 559px)'
// The video shows once it has a frame, over the first-frame picture
const framed = ref(false)
// Chosen once mounted, from the frame's width, so only one file loads
const clip = computed(() => shape.value && props.video?.[shape.value])
let frame = 0
let last = 0
function tick(now: number) {
  if (film.value && introducing.value) {
    intro.value += last ? Math.min(now - last, 100) : 0
    if (!introducing.value) {
      film.value.play().catch(() => {})
    }
  } else if (film.value) {
    t.value = film.value.currentTime * 1000
  } else if (last) {
    t.value = (t.value + Math.min(now - last, 100)) % LOOP
  }
  last = now
  frame = requestAnimationFrame(tick)
}
watch(playing, (on) => {
  cancelAnimationFrame(frame)
  last = 0
  if (on) {
    frame = requestAnimationFrame(tick)
  }
  if (film.value) {
    if (on && !introducing.value) {
      film.value.play().catch(() => {})
    } else {
      film.value.pause()
    }
  }
})
let unseen: (() => void) | undefined
let resize: ResizeObserver | undefined
onMounted(() => {
  if (custom) {
    return
  }
  shape.value = matchMedia(TALL).matches ? 'tall' : 'wide'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const settle = () => {
    still.value = props.video ? prefersStill() : motion.matches
    if (still.value) {
      // A recording stays on its first frame, the sign as visitors see it, with its line lit
      t.value = props.video ? 0 : LAST
      intro.value = INTRO.end
    }
  }
  settle()
  motion.addEventListener('change', settle)
  unseen = whenSeen(root.value!, () => visible.value = true, () => visible.value = false)
  resize = new ResizeObserver(() => {
    measure()
    if (linking.value) {
      measureLink()
    }
  })
  resize.observe(stage.value!)
  measure()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  unseen?.()
  resize?.disconnect()
})
const pointer = computed(() => points.value?.[scene.value.cursor])
</script>

<template>
  <figure
    ref="root"
    class="dh"
    :class="{ 'dh-still': still, 'dh-custom': custom }"
    @pointerenter="over = true"
    @pointerleave="over = false"
    @focusin="over = true"
    @focusout="over = false"
  >
    <slot v-if="custom" />
    <figcaption
      v-if="!custom"
      class="sr-only"
    >
      {{ copy.description }}
    </figcaption>

    <div
      v-if="!custom"
      ref="stage"
      class="dh-shot"
      aria-hidden="true"
    >
      <div
        v-if="video"
        class="dh-window"
      >
        <div class="dh-browser">
          <i /><i /><i />
          <span class="dh-url">{{ copy.address }}</span>
        </div>
        <!-- Started only by `playing`, once it's well in view (whenSeen) -->
        <div class="dh-film">
          <!-- The first frame, in the page's HTML, so the window is never empty while the page loads -->
          <picture>
            <source
              :media="TALL"
              :srcset="withBase(video.tall.poster, baseURL)"
            >
            <img
              :src="withBase(video.wide.poster, baseURL)"
              alt=""
            >
          </picture>
          <video
            ref="film"
            class="dh-video"
            :class="{ 'dh-tall': shape === 'tall', 'dh-framed': framed }"
            :src="clip ? withBase(clip.src, baseURL) : undefined"
            :poster="clip ? withBase(clip.poster, baseURL) : undefined"
            preload="metadata"
            muted
            loop
            playsinline
            @loadeddata="framed = true"
          />
          <!-- The sign's place in the recording (both shapes keep it still), with the rest dimmed around it -->
          <span
            ref="spot"
            class="dh-spot"
            :class="{ 'on': linking, 'dh-tall': shape === 'tall' }"
          />
        </div>
      </div>
      <div
        v-else
        class="dh-window"
        :class="{ 'dh-fading': scene.fading }"
      >
        <div class="dh-browser">
          <i /><i /><i />
          <span class="dh-url">{{ copy.address }}</span>
        </div>
        <div
          v-if="scene.editing"
          class="dh-bar"
        >
          <b class="dh-done">Done</b>
        </div>
        <div class="dh-site">
          <div class="dh-site-head">
            <span>{{ copy.site }}</span><small>Cheeses</small>
          </div>
          <div class="dh-page">
            <h4>{{ copy.title }}</h4>
            <p
              ref="sign"
              class="dh-sign"
              :class="{ 'dh-is-live': scene.status === 'Live', 'dh-is-draft': scene.status === 'Draft' }"
            >
              <span :class="{ 'dh-sel': scene.selected }">{{ scene.text }}</span><b
                v-if="scene.typing"
                class="dh-caret"
              />
            </p>
          </div>
          <Transition name="dh-pop">
            <div
              v-if="scene.published"
              class="dh-toast"
            >
              <span>✓</span> {{ copy.published }}
            </div>
          </Transition>
        </div>
        <div
          v-if="scene.editing"
          class="dh-manager"
        >
          <span class="dh-tab">Text</span><span class="dh-tab dh-on">Publish</span>
          <em
            class="dh-status"
            :class="`dh-${scene.status}`"
          >{{ scene.status }}</em>
          <b
            ref="button"
            class="dh-btn"
            :class="{ 'dh-off': scene.status !== 'Draft' }"
          >{{ copy.publish }}</b>
        </div>
      </div>
      <svg
        v-if="!video && pointer"
        class="dh-pointer"
        :class="{ 'dh-clicking': scene.clicking }"
        :style="{ translate: `${pointer.x}px ${pointer.y}px` }"
        viewBox="0 0 16 22"
        width="16"
        height="22"
      ><path
        d="M1 1v17l4.5-4.2 3 6.7 2.8-1.2-3-6.6H14z"
        fill="#fff"
        stroke="#111"
        stroke-width="1.3"
        stroke-linejoin="round"
      /></svg>
    </div>

    <div
      v-if="!custom"
      class="dh-editor cb"
      aria-hidden="true"
    >
      <div class="dh-tabbar">
        <span class="dh-file">
          <NightFileIcon :file="path" />
          {{ path.split('/').pop() }}
        </span>
        <small>{{ path }}</small>
      </div>
      <pre ref="code"><code><span
        v-for="row in rows"
        :key="row.n"
        :data-n="row.n"
        :class="{ 'dh-lit': row.lit, 'dh-near': row.near, 'dh-folded': row.folded }"
        :style="{ '--i': row.folded ? 0 : row.line.indent }"
      ><span
        v-if="row.folded"
        class="dh-fold"
      >› {{ row.label }}</span><template
        v-for="(part, n) in row.folded ? [] : row.line.parts"
        :key="n"
      ><i
        v-if="part[1] !== undefined"
        :class="`c${part[1]}`"
      >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template></span></code></pre>
    </div>
    <svg
      v-if="video && link"
      class="dh-link"
      :class="{ on: linking }"
      aria-hidden="true"
    >
      <path :d="link.d" />
      <circle
        :cx="link.x"
        :cy="link.y"
        r="4"
      />
    </svg>
  </figure>
  <!-- Play and pause: the site's one control for every preview, under it at the right, as in the story -->
  <div
    v-if="(!still || recorded) && !custom"
    class="dh-controls"
  >
    <NightRecorded
      v-if="recorded"
      class="dh-recorded"
      :text="recorded"
    />
    <HomePlayButton
      v-if="!still"
      class="dh-pause"
      :state="paused ? 'play' : 'pause'"
      name="the Sign component being edited"
      @click="chosen = paused ? 'playing' : 'paused'"
    />
  </div>
</template>
