<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * The developers page's story: text steps scroll past a screen that stays put (on phones, pinned at
 * the top with the steps passing under it). Each step plays on the screen once it's reached; with
 * reduced motion it's shown finished.
 */
type Step = { title: string, text: string, after?: string }
type Labels = { visitor: string, editor: string, address: string, screen: string, back: string, front: string, code: string, result: string, only: string, unit: string, unitOne: string, go: string, total: string }
const props = defineProps<{ steps: Step[], samples: Record<string, CodeSample>, labels: Labels }>()

const SCREENS = ['term', 'lit', 'gen', 'php', 'vue', 'add', 'style', 'publish'] as const
const active = ref(0)
const t = ref(0)
const reduced = ref(false)
const screen = computed(() => SCREENS[active.value] ?? 'term')
// The result's window crossfades only when its page changes: the API's answer, the home page, the shop page
const scene = computed(() => result.value === 'json' ? 'json' : result.value === 'inline' ? 'home' : 'shop')
const sample = (name: string) => props.samples[name]

// What the tree beside the generator shows
const made = computed(() => {
  if (screen.value !== 'gen') {
    return { vue: true, php: true }
  }
  const times = timeTerm(componentTerminal).times
  return { vue: t.value >= times[VUE_MADE]!, php: t.value >= times[PHP_MADE]! }
})

// The file a step types: one file grows, one effect at a time. Step 7 also shows the page template.
const editor = computed(() => {
  const edit = STORY_EDITS[screen.value]
  return edit && { from: sample(edit.from ?? ''), to: sample(edit.to), path: edit.path, fresh: edit.fresh, peek: edit.peek && { to: sample(edit.peek.to), path: edit.peek.path } }
})

/*
 * A code step shows its code, then once it's written, what it does. A switch above the screen flips
 * between the two; once the reader has used it, the step stays where they put it.
 */
type Face = 'code' | 'result'
const HOLD = 1200
const MORPH = 500
const codeEnd = ref(Number.POSITIVE_INFINITY)
const chosen = ref<Face>()
const pickedAt = ref<number>()
watch(screen, () => {
  codeEnd.value = Number.POSITIVE_INFINITY
  chosen.value = undefined
  pickedAt.value = undefined
})
const flipAt = computed(() => Math.min(codeEnd.value + HOLD, pickedAt.value ?? Number.POSITIVE_INFINITY))
// With reduced motion nothing flips by itself: the code stays, and the switch shows the result
// A step opened finished (going back, or seen before) shows its code; the switch has the result
const instant = ref(false)
const face = computed<Face>(() => chosen.value ?? (!reduced.value && !instant.value && t.value >= codeEnd.value + HOLD ? 'result' : 'code'))
function pick(next: Face) {
  if (next === 'result' && pickedAt.value === undefined && t.value < flipAt.value) {
    pickedAt.value = t.value
  }
  chosen.value = next
}
/*
 * Lines left to write: the code steps' new lines, counted from the same files the editor types. The
 * title's "21 lines of code" leaves it as the reader scrolls on, shrinking to a counter above the
 * screen, which counts down as each step's code is typed. At 0 it pops, and stops following the
 * screen. Between steps, an aside on the step before shows above it. Scrolling back undoes it all.
 */
const written = computed(() => storyLines(props.samples))
const total = computed(() => Object.values(written.value).reduce((sum, count) => sum + count, 0))
// What's left: it goes by the step you're on, never by typing time or the Code | Result switch
const remaining = computed(() => SCREENS.reduce((left, name, index) =>
  index <= active.value ? left - (written.value[name] ?? 0) : left, total.value))
const shown = ref(0)
const pop = ref(false)
let rolling = 0
let popping: ReturnType<typeof setTimeout> | undefined
// At 0, after its moment, the count fades out with the screen; a count above 0 brings it back
const gone = ref(false)
let going: ReturnType<typeof setTimeout> | undefined
watch(remaining, (to, from) => {
  cancelAnimationFrame(rolling)
  clearTimeout(going)
  gone.value = false
  if (to === 0) {
    going = setTimeout(() => gone.value = true, reduced.value ? 1200 : 600 + 800)
  }
  const start = shown.value
  if (reduced.value || start === to) {
    shown.value = to
    return
  }
  const begin = performance.now()
  const step = (now: number) => {
    const done = Math.min(1, (now - begin) / 600)
    shown.value = Math.round(start + (to - start) * (1 - (1 - done) ** 3))
    rolling = done < 1 ? requestAnimationFrame(step) : 0
    if (done === 1 && to === 0 && from > 0) {
      pop.value = true
      clearTimeout(popping)
      popping = setTimeout(() => pop.value = false, 800)
    }
  }
  rolling = requestAnimationFrame(step)
})
const live = ref(false)
// The line across the page after step k, once it has scrolled past
const beat = (index: number) => (props.steps[index]?.after ?? '').replace('{n}', String(written.value[SCREENS[index]!] ?? 0))

const count = useTemplateRef<HTMLElement>('count')
const probe = useTemplateRef<HTMLElement>('probe')
let placing = 0
// Frames keep coming for a moment after a step changes
let settleUntil = 0
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (p: number) => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2

/*
 * What doesn't change as the page scrolls, measured once and again on resize: page positions of the
 * title, the story and its gaps, and the stage's sticky top. Each frame then only reads scrollY and
 * where the Code | Result switch sits in the screen, and writes transforms.
 */
type Geo = {
  phone: boolean
  vh: number
  title: { top: number, left: number, width: number, height: number, size: number }
  size: number
  line: number
  story: { top: number, bottom: number }
  stage: { pin: number, height: number, left: number, screen: number }
  beats: { top: number, end: number, centre: number, margin: number }[]
  bodies: { el: HTMLElement, top: number }[]
}
let geo: Geo | undefined
const vh = () => probe.value?.offsetHeight || innerHeight

/*
 * Each gap is sized so its line never shares the screen with a step's text, the screen or the count.
 * The line lags the page by DRIFT: its centre sits at c = L + (vh / 2 - L) * DRIFT, where L is where it
 * would be without it. With the line h tall and its centre a below the gap's top:
 * - on the way in, the step before (and the screen, just above it) ends at the gap's top. The line's
 *   top is still below it when the line's top leaves the window's bottom if
 *   a >= DRIFT * (vh * (1 - DRIFT / 2) + h / 2) / (1 - DRIFT) - DRIFT * vh / 2 + h / 2;
 * - on the way out the same holds the other way up, from the gap's own end, where the count arrives
 *   `count` above the next step's text: the gap's own part is a + that much + count.
 * At a lag of a quarter that's about a third of a window either side of the line.
 */
const DRIFT = .25
function gaps(phone: boolean, vh: number, tally: number, screen: number, y: number) {
  // `screen`: from the stage's top to the screen's bottom
  const safe = vh * .04
  const margin = vh * (phone ? .04 : .06)
  const count = (phone ? 8 : 12) + Math.max(34, 17 + tally / 2) + margin
  return [...list.value!.querySelectorAll<HTMLElement>('.ds-beat')].map((beat) => {
    const h = beat.querySelector('p')!.offsetHeight
    const lag = DRIFT * (vh * (1 - DRIFT / 2) + h / 2) / (1 - DRIFT) - DRIFT * vh / 2 + h / 2
    const a = lag + safe
    const own = a + lag + count + safe
    // On phones the screen comes back above the next step's card, so the gap ends with room for it
    const room = phone ? screen + margin + 16 : 0
    beat.style.paddingTop = `${a - h / 2}px`
    beat.style.height = `${own + room}px`
    const edge = beat.getBoundingClientRect()
    return { top: edge.top + y, end: edge.top + y + own, centre: edge.top + y + a, margin }
  })
}

function measure() {
  const counter = count.value
  const title = list.value?.closest('section')?.querySelector<HTMLElement>('.head h2')
  const stage = stageOf()
  const screenBox = stage?.querySelector<HTMLElement>('.ds-screen')
  const root = list.value?.parentElement
  if (!counter || !title || !stage || !screenBox || !root || !list.value) {
    return
  }
  const phone = matchMedia('(max-width: 700px)').matches
  const y = scrollY
  // Set like the title, at a smaller size
  const look = getComputedStyle(title)
  const big = parseFloat(look.fontSize)
  const size = phone ? 14 : 18
  counter.style.fontFamily = look.fontFamily
  counter.style.fontWeight = look.fontWeight
  counter.style.letterSpacing = `${(parseFloat(look.letterSpacing) || 0) / big}em`
  counter.style.lineHeight = String(parseFloat(look.lineHeight) / big || 1.2)
  counter.style.fontSize = `${size}px`
  const head = title.getBoundingClientRect()
  // It wraps as the title does: the same words at the same width, scaled
  const tally = counter.querySelector<HTMLElement>('.ds-tally')!
  tally.style.width = `${head.width * size / big}px`
  const box = root.getBoundingClientRect()
  const stageBox = stage.getBoundingClientRect()
  geo = {
    phone,
    vh: vh(),
    title: { top: head.top + y, left: head.left, width: head.width, height: head.height, size: big },
    size,
    line: tally.offsetHeight,
    story: { top: box.top + y, bottom: box.bottom + y },
    stage: { pin: parseFloat(getComputedStyle(stage).top) || 0, height: stage.offsetHeight, left: screenBox.getBoundingClientRect().left, screen: screenBox.getBoundingClientRect().top - stageBox.top },
    beats: gaps(phone, vh(), tally.offsetHeight, screenBox.getBoundingClientRect().bottom - stageBox.top, y),
    bodies: [...list.value.querySelectorAll<HTMLElement>('.ds-body')].map(el => ({ el, top: el.getBoundingClientRect().top + y }))
  }
}

/*
 * One fixed element makes the whole journey, so nothing is swapped at the end: it's scaled and moved
 * from the title's box towards its spot above the screen, and once there it follows that spot.
 *
 * The gap after a step is taller than the window: the screen scrolls up and away with the page before
 * it, and the next step brings it back up from below, as if each step had its own pinned screen. The
 * line in the gap lags the page a little (DRIFT).
 */
function place(now = performance.now()) {
  placing = 0
  if (!geo) {
    measure()
  }
  const counter = count.value
  const stage = stageOf()
  const title = list.value?.closest('section')?.querySelector<HTMLElement>('.head h2')
  if (!geo || !counter || !stage || !title) {
    return
  }
  // The only read: the scroll
  const y = scrollY
  const lines = [...list.value!.querySelectorAll<HTMLElement>('.ds-beat > p')]

  const { vh, phone, stage: at } = geo
  // Where the sticky stage is without being let go, then let go around each gap
  const natural = Math.min(Math.max(geo.story.top - y, at.pin), geo.story.bottom - y - at.height)
  let offset = 0
  geo.beats.forEach((beat, index) => {
    const top = beat.top - y
    const end = beat.end - y
    if (end < -vh || top > 2 * vh) {
      return
    }
    const { margin } = beat
    const leaving = (top + end) / 2 > vh / 2
    // After the last gap the screen doesn't come back
    const shift = leaving ? Math.min(0, top - margin - (natural + at.height)) : index === geo!.beats.length - 1 ? -(natural + at.height + vh) : Math.max(0, end + margin - natural)
    if (Math.abs(shift) > Math.abs(offset)) {
      offset = shift
    }
  })
  const screenTop = natural + offset + at.screen

  // The title's journey: from when it's 40% down the window to when the screen pins
  const from = { top: geo.title.top - y, left: geo.title.left }
  const startY = vh * .4
  const endY = Math.min(startY - 40, from.top - (natural - at.pin))
  const p = reduced.value ? (from.top < startY ? 1 : 0) : clamp((startY - from.top) / (startY - endY))
  const e = ease(p)
  const s = geo.title.size / geo.size + (1 - geo.title.size / geo.size) * e
  // Its spot: the row just above the screen, level with the Code | Result switch, flush with the screen's left edge
  const top = screenTop - (phone ? 8 : 12) - 17 - geo.line / 2
  const x = from.left + (at.left - from.left) * e

  // Writes
  stage.style.transform = offset ? `translateY(${offset}px)` : ''
  lines.forEach((line, index) => {
    const beat = geo!.beats[index]!
    const centre = beat.centre - y
    if (reduced.value) {
      line.style.transform = ''
      line.style.opacity = ''
      return
    }
    // It fades in as it comes up the lower part of the window and out before it reaches the top
    const at = centre + (vh / 2 - centre) * DRIFT
    line.style.transform = `translateY(${Math.round(at - centre)}px)`
    line.style.opacity = String(Math.round(Math.min(clamp((vh - at) / (vh * .3)), clamp((at - vh * .1) / (vh * .25))) * 100) / 100)
  })
  // On phones each card fades out as its top goes under the pinned screen and count
  if (phone) {
    const under = screenTop - at.screen + geo.stage.height
    for (const body of geo.bodies) {
      body.el.style.setProperty('--ds-under', String(Math.round(clamp((body.top - y - under + 48) / 48) * 100) / 100))
    }
  }
  counter.style.transform = `translate(${x}px, ${from.top + (top - from.top) * e}px) scale(${s})`
  live.value = p > 0
  title.style.visibility = p > 0 && !reduced.value ? 'hidden' : ''
  if (now < settleUntil) {
    schedule()
  }
}
const schedule = () => placing ||= requestAnimationFrame(place)
const remeasure = () => {
  geo = undefined
  schedule()
}
let resized: ResizeObserver | undefined
watch([active, remaining], () => {
  settleUntil = performance.now() + 900
  nextTick(schedule)
})

const result = computed(() => ({ vue: 'inline', add: 'add', style: 'style', publish: 'publish' } as const)[screen.value as 'php'])
const resultT = computed(() => screen.value === 'publish' ? t.value : t.value - flipAt.value - MORPH)
const showResult = computed(() => screen.value === 'publish' || (!!result.value && face.value === 'result'))

// Step 4: once Sign.php has its column, a terminal slides in under it to migrate and ask the API
const RUN = 600
const migrating = computed(() => screen.value === 'php' && t.value >= codeEnd.value + RUN)
const migrateT = computed(() => t.value - codeEnd.value - RUN)
// As the file makes room, it scrolls to the end, where the new column is
watch(migrating, (on) => {
  if (on) {
    setTimeout(() => {
      const file = list.value?.parentElement?.querySelector<HTMLElement>('.ds-stack .ds-scroll')
      file?.scrollTo({ top: file.scrollHeight, behavior: reduced.value ? 'instant' : 'smooth' })
    }, reduced.value ? 0 : RUN + 50)
  }
})

// The window fits its file, up to the screen's height; the site uses the same window
const fit = ref<number>()
const fitStyle = computed(() => fit.value && !['gen', 'php'].includes(screen.value) ? { '--fit': `${fit.value}px` } : undefined)

const list = useTemplateRef<HTMLElement>('list')
const stageOf = () => list.value?.parentElement?.querySelector<HTMLElement>(':scope > .ds-stage') ?? null
let observer: IntersectionObserver | undefined
let frame = 0
let start = 0
function tick(now: number) {
  t.value = now - start
  frame = t.value < 60000 ? requestAnimationFrame(tick) : 0
}
// A step plays the first time it's reached going down; going back, or once played, it's shown finished
const played = new Set<number>()
function open(index: number) {
  if (index === active.value && start) {
    return
  }
  const back = index < active.value
  active.value = index
  cancelAnimationFrame(frame)
  start = 1
  instant.value = reduced.value || back || played.has(index)
  if (instant.value) {
    t.value = 1e9
    return
  }
  played.add(index)
  start = performance.now()
  t.value = 0
  frame = requestAnimationFrame(tick)
}

// On wider screens, a thin line through the middle of the pinned screen
function line() {
  const stage = stageOf()
  if (!stage) {
    return '-55% 0px -40% 0px'
  }
  const middle = parseFloat(getComputedStyle(stage).top) + stage.offsetHeight / 2
  return `${-Math.round(middle - 2)}px 0px ${-Math.round(innerHeight - middle - 2)}px 0px`
}

// On phones, a line just below the pinned screen, so the step being read is never under it.
// Its cards also come to rest there (scroll-margin-top in the CSS).
function below() {
  const stage = stageOf()
  const bottom = (stage?.offsetHeight ?? innerHeight * 0.6) + 24
  // The page's own scroll-padding-top (for the site header) is added to a card's scroll-margin-top
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  list.value?.style.setProperty('--ds-below', `${bottom - padding}px`)
  return `${-bottom + 8}px 0px ${-Math.round(innerHeight - bottom - 60)}px 0px`
}

onMounted(() => {
  reduced.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced.value) {
    t.value = 1e9
  }
  // A step is reached when it crosses the middle, or on phones a line just below the pinned screen
  const phone = matchMedia('(max-width: 700px)').matches
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        open(Number((entry.target as HTMLElement).dataset.step))
      }
    }
  }, { rootMargin: phone ? below() : line() })
  for (const step of list.value?.querySelectorAll('[data-step]') ?? []) {
    observer.observe(step)
  }
  shown.value = remaining.value
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', remeasure)
  // The story's own size changes too (fonts, the screen's files): measure again
  resized = new ResizeObserver(remeasure)
  resized.observe(list.value!)
  resized.observe(list.value!.closest('section')!.querySelector('.head')!)
  schedule()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  cancelAnimationFrame(rolling)
  cancelAnimationFrame(placing)
  clearTimeout(popping)
  clearTimeout(going)
  resized?.disconnect()
  removeEventListener('scroll', schedule)
  removeEventListener('resize', remeasure)
  list.value?.closest('section')?.querySelector<HTMLElement>('.head h2')?.style.removeProperty('visibility')
})
</script>

<template>
  <div
    class="ds"
    :data-screen="screen"
  >
    <div class="ds-stage">
      <figure
        class="ds-screen"
        :class="{ 'ds-bare': !['term', 'lit'].includes(screen) }"
        role="group"
        :aria-label="`${labels.screen}: ${steps[active]?.title}`"
      >
        <Transition
          name="ds-morph"
          mode="out-in"
        >
          <DevTerm
            v-if="screen === 'term'"
            key="term"
            :script="createTerminal"
            :t="t"
          />
          <div
            v-else-if="screen === 'lit'"
            key="trees"
            class="ds-trees ds-lit"
          >
            <DevTree
              :rows="apiTreeOpen"
              :head="{ label: labels.back, logos: ['symfony', 'api-platform'] }"
            />
            <DevTree
              :rows="appTreeOpen"
              :head="{ label: labels.front, logos: ['nuxt'] }"
            />
          </div>
          <div
            v-else
            key="work"
            class="ds-work"
            :class="{ 'ds-fit': !!fitStyle }"
            :style="fitStyle"
          >
            <Transition
              name="ds-chrome"
              appear
            >
              <div
                v-if="result && screen !== 'publish'"
                class="ds-switch"
                role="group"
                :aria-label="labels.screen"
                :data-face="face"
              >
                <button
                  type="button"
                  :aria-pressed="face === 'code'"
                  @click="pick('code')"
                >
                  {{ labels.code }}
                </button>
                <button
                  type="button"
                  :aria-pressed="face === 'result'"
                  @click="pick('result')"
                >
                  {{ labels.result }}
                </button>
              </div>
            </Transition>
            <div class="ds-win">
              <Transition name="ds-face">
                <DevAdmin
                  v-if="showResult && result"
                  :key="scene"
                  class="ds-face"
                  :step="result"
                  :t="resultT"
                  :labels="labels"
                  :json="sample('DevSign.json')"
                />
                <div
                  v-else
                  class="ds-face ds-code"
                >
                  <div :class="['ds-split', screen === 'gen' ? 'ds-wide' : 'ds-narrow']">
                    <DevTree
                      class="ds-side"
                      :rows="sideTree"
                      :made="made"
                      :lit="['vue', 'php']"
                    />
                    <div
                      class="ds-pane"
                      :class="{ 'ds-stack': screen === 'php', 'ds-run': migrating }"
                    >
                      <Transition name="ds-swap">
                        <DevTerm
                          v-if="screen === 'gen'"
                          :script="componentTerminal"
                          :t="t"
                        />
                        <DevEditor
                          v-else-if="editor"
                          :key="screen"
                          v-bind="editor"
                          :t="t"
                          @end="codeEnd = $event"
                          @fit="fit = $event"
                          @touch="pick('code')"
                        />
                      </Transition>
                      <div
                        v-if="screen === 'php'"
                        class="ds-under"
                      >
                        <DevTerm
                          v-if="migrating"
                          :script="migrateTerminal"
                          :t="migrateT"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </Transition>
      </figure>
    </div>
    <ol
      ref="list"
      class="ds-steps"
    >
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        :data-step="index"
        :class="{ 'ds-on': index === active }"
      >
        <div class="ds-body">
          <b class="ds-num">{{ index + 1 }}</b>
          <h3>{{ step.title }}</h3>
          <NightHtml
            as="p"
            :html="step.text"
          />
        </div>
        <div
          v-if="step.after"
          class="ds-beat"
        >
          <NightHtml
            as="p"
            :html="beat(index)"
          />
        </div>
      </li>
    </ol>
    <div
      ref="count"
      class="ds-count"
      :class="{ 'ds-live': live, 'ds-pop': pop, 'ds-zero': shown === 0, 'ds-gone': gone }"
      aria-hidden="true"
    >
      <p class="ds-tally">
        <template v-if="shown">
          {{ `${labels.only} ` }}
        </template><span class="ds-tally-main"><b>{{ shown }}</b>{{ ` ${shown === 1 ? labels.unitOne : labels.unit}` }}</span><span class="ds-tally-end">{{ ` ${labels.go}` }}</span>
      </p>
    </div>
    <i
      ref="probe"
      class="ds-vh"
      aria-hidden="true"
    />
    <p class="sr-only">
      {{ labels.total.replace('{n}', String(total)) }}
    </p>
  </div>
</template>
