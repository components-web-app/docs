<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'
import type { gsap as Gsap } from 'gsap'

/*
 * The developers page's story: steps scroll past a screen that's pinned beside them (on phones, above
 * them). GSAP's ScrollTrigger runs it, all from the scroll position, so it plays backwards too.
 *
 * The steps come in chapters (storyChapters): the steps between two lines across the page. Each
 * chapter has its own rail beside it, and in the rail a sticky slot: the screen sits in the slot of
 * the chapter being read, so it comes up from below with its chapter, pins, and leaves with the page
 * at the chapter's end, the browser moving it as it scrolls. Between chapters, where neither slot is
 * on screen, the screen moves to the next slot. Each step's text pins beside the screen in the same way.
 *
 * While a step is pinned, scrolling types its code: the step's `t` (ms into its script) follows the
 * scroll, and the code is complete just before the step leaves. Between chapters, the step's `after`
 * line drifts up a little slower than the page, fading in and out in the gap.
 */
type Step = { title: string, text: string, after?: string }
type Labels = { visitor: string, editor: string, address: string, screen: string, back: string, front: string, code: string, result: string, only: string, unit: string, unitOne: string, go: string, total: string }
const props = defineProps<{ steps: Step[], samples: Record<string, CodeSample>, labels: Labels }>()

const SCREENS = ['term', 'lit', 'gen', 'php', 'vue', 'add', 'style', 'publish'] as const
type Screen = typeof SCREENS[number]
// How far each step scrolls while it's pinned, in windows: more for more to type
const RUN: Record<Screen, number> = { term: 1.1, lit: 0.45, gen: 1.1, php: 1.15, vue: 0.9, add: 1.15, style: 0.8, publish: 1 }
const PHONE = '(max-width: 700px)'

const chapters = computed(() => storyChapters(props.steps))
const chapterOf = (index: number) => chapters.value.findIndex(chapter => chapter.includes(index))
const active = ref(0)
// The chapter whose slot holds the screen
const dock = ref(0)
const docked = ref(false)
const reduced = ref(false)
// How far each step's script has played, 0 to 1, from the scroll
const progress = ref<number[]>(props.steps.map(() => 0))
const screen = computed<Screen>(() => SCREENS[active.value] ?? 'term')
// The result's window crossfades only when its page changes: the home page, the shop page
const scene = computed(() => result.value === 'inline' ? 'home' : 'shop')
const sample = (name: string) => props.samples[name]

/*
 * A code step shows its code, then once it's written, what it does. A switch above the screen flips
 * between the two; once the reader has used it, the step stays where they put it.
 */
type Face = 'code' | 'result'
const HOLD = 500
const MORPH = 500
// Step 4: once Sign.php has its column, a terminal slides in under it to migrate and ask the API
const MIGRATE = 600
const codeEnd = ref<number>()
const chosen = ref<Face>()
const pickedAt = ref<number>()
watch(screen, () => {
  codeEnd.value = undefined
  chosen.value = undefined
  pickedAt.value = undefined
})
const result = computed(() => ({ vue: 'inline', add: 'add', style: 'style', publish: 'publish' } as const)[screen.value as 'vue'])
// Until the editor has measured its file, a guess at how long its typing takes
const typed = computed(() => codeEnd.value ?? 4000)
// The length of the active step's script, in ms
const duration = computed(() => {
  switch (screen.value) {
    case 'term': return timeTerm(createTerminal).end + 300
    case 'lit': return 1000
    case 'gen': return timeTerm(componentTerminal).end + 300
    case 'php': return typed.value + MIGRATE + timeTerm(migrateTerminal).end + 300
    case 'publish': return ADMIN_END.publish
    default: return typed.value + HOLD + MORPH + ADMIN_END[result.value ?? 'inline']
  }
})
// With reduced motion every step is shown finished
const t = computed(() => reduced.value ? 1e9 : (progress.value[active.value] ?? 0) * duration.value)
const flipAt = computed(() => Math.min(typed.value + HOLD, pickedAt.value ?? Number.POSITIVE_INFINITY))
// With reduced motion nothing flips by itself: the code stays, and the switch shows the result
const face = computed<Face>(() => chosen.value ?? (!reduced.value && codeEnd.value !== undefined && t.value >= codeEnd.value + HOLD ? 'result' : 'code'))
function pick(next: Face) {
  if (next === 'result' && pickedAt.value === undefined && t.value < flipAt.value) {
    pickedAt.value = t.value
  }
  chosen.value = next
}
const resultT = computed(() => screen.value === 'publish' ? t.value : t.value - flipAt.value - MORPH)
const showResult = computed(() => screen.value === 'publish' || (!!result.value && face.value === 'result'))

// What the tree beside the generator shows
const made = computed(() => {
  if (screen.value !== 'gen') {
    return { vue: true, php: true }
  }
  const times = timeTerm(componentTerminal).times
  return { vue: t.value >= times[VUE_MADE]!, php: t.value >= times[PHP_MADE]! }
})
// Step 2: the two folders open row by row as it scrolls
const opened = (rows: TreeRow[]) => rows.slice(0, Math.max(1, Math.ceil(rows.length * Math.min(1, t.value / 1000))))

// The file a step types: one file grows, one effect at a time. Step 6 also shows the page template.
const editor = computed(() => {
  const edit = STORY_EDITS[screen.value]
  return edit && { from: sample(edit.from ?? ''), to: sample(edit.to), path: edit.path, fresh: edit.fresh, peek: edit.peek && { to: sample(edit.peek.to), path: edit.peek.path } }
})
const migrating = computed(() => screen.value === 'php' && codeEnd.value !== undefined && t.value >= codeEnd.value + MIGRATE)
const migrateT = computed(() => t.value - typed.value - MIGRATE)
// As the file makes room, it scrolls to the end, where the new column is
const root = useTemplateRef<HTMLElement>('root')
watch(migrating, (on) => {
  if (on) {
    setTimeout(() => {
      const file = root.value?.querySelector<HTMLElement>('.ds-stack .ds-scroll')
      file?.scrollTo({ top: file.scrollHeight, behavior: reduced.value ? 'instant' : 'smooth' })
    }, reduced.value ? 0 : MIGRATE + 50)
  }
})

// The window fits its file, up to the screen's height; the site uses the same window
const fit = ref<number>()
const fitStyle = computed(() => fit.value && !['gen', 'php'].includes(screen.value) ? { '--fit': `${fit.value}px` } : undefined)

/*
 * Lines left to write: the code steps' new lines, counted from the same files the editor types. The
 * title's "21 lines of code" leaves it as the reader scrolls on, shrinking to a counter above the
 * screen, which counts down as each step's code is written. At 0 it pops, and it fades out as the
 * screen leaves after the last step.
 */
const written = computed(() => storyLines(props.samples))
const total = computed(() => Object.values(written.value).reduce((sum, count) => sum + count, 0))
// A step's lines count once its code is written: where its scroll has typed them
function writtenBy(index: number) {
  if (reduced.value) {
    return index <= active.value
  }
  const at = index === active.value && codeEnd.value !== undefined ? Math.min(0.98, codeEnd.value / duration.value) : 0.5
  return (progress.value[index] ?? 0) >= at
}
const remaining = computed(() => SCREENS.reduce((left, name, index) => writtenBy(index) ? left - (written.value[name] ?? 0) : left, total.value))
const shown = ref(remaining.value)
// The line across the page after step k
const beat = (index: number) => (props.steps[index]?.after ?? '').replace('{n}', String(written.value[SCREENS[index]!] ?? 0))

const docks = useTemplateRef<HTMLElement[]>('docks')
const dockTo = computed(() => docks.value?.find(slot => slot.dataset.chapter === String(dock.value)))
const counter = () => root.value?.querySelector<HTMLElement>('.ds-count') ?? null

/*
 * Where things are, measured whenever ScrollTrigger measures (a resize, fonts, the page's height).
 * Each rail spans its chapter's steps; its slot pins `lead` above where the steps' text pins.
 */
type Geo = {
  vh: number
  steps: { from: number, typeStart: number, typeEnd: number, pinEnd: number, height: number }[]
  travel: { start: number, end: number, x: number, y: number, scale: number }
  leave: number
  beats: { top: number, height: number }[]
}
let geo: Geo | undefined
let title: HTMLElement | null = null

function layout() {
  const el = root.value
  const count = counter()
  title = el?.closest('section')?.querySelector<HTMLElement>('.head h2') ?? null
  if (!el || !count || !title) {
    return
  }
  const phone = matchMedia(PHONE).matches
  const vh = innerHeight
  const y = scrollY
  const rails = [...el.querySelectorAll<HTMLElement>(':scope > .ds-rail')]
  const bodies = [...el.querySelectorAll<HTMLElement>('.ds-body')]
  const texts = bodies.map(body => body.querySelector<HTMLElement>('.ds-text')!)
  const slot = rails[0]?.querySelector<HTMLElement>('.ds-slot')
  const stage = el.querySelector<HTMLElement>('.ds-stage')
  if (!slot || !stage || !texts[0]) {
    return
  }
  const textTop = parseFloat(getComputedStyle(texts[0]).top) || 0
  const slotTop = parseFloat(getComputedStyle(slot).top) || 0
  const lead = textTop - slotTop
  const top = el.getBoundingClientRect().top + y
  const boxes = bodies.map((body) => {
    const box = body.getBoundingClientRect()
    return { top: box.top + y, bottom: box.bottom + y }
  })
  const heights = texts.map(text => text.offsetHeight)
  const railTops = chapters.value.map((chapter, c) => {
    const start = boxes[chapter[0]!]!.top - lead
    const end = boxes[chapter.at(-1)!]!.bottom
    rails[c]!.style.top = `${start - top}px`
    rails[c]!.style.height = `${end - start}px`
    return { start, end }
  })

  // The counter is set like the title, at a smaller size, and wraps as the title does
  const look = getComputedStyle(title)
  const big = parseFloat(look.fontSize)
  const size = phone ? 14 : 18
  count.style.fontFamily = look.fontFamily
  count.style.fontWeight = look.fontWeight
  count.style.letterSpacing = `${(parseFloat(look.letterSpacing) || 0) / big}em`
  count.style.lineHeight = String(parseFloat(look.lineHeight) / big || 1.2)
  count.style.fontSize = `${size}px`
  const head = title.getBoundingClientRect()
  count.querySelector<HTMLElement>('.ds-tally')!.style.width = `${head.width * size / big}px`
  // Where the counter rests when the first slot is at the top of its rail: its spot above the screen
  const restTop = railTops[0]!.start + stage.offsetTop + count.offsetTop
  const restLeft = el.getBoundingClientRect().left + rails[0]!.offsetLeft + slot.offsetLeft + stage.offsetLeft + count.offsetLeft
  // The title's journey ends as the screen pins, so until then the two move together with the page
  const end = railTops[0]!.start - slotTop
  const slotHeight = slot.offsetHeight

  geo = {
    vh,
    steps: boxes.map((box, index) => {
      const chapter = chapterOf(index)
      const first = chapters.value[chapter]![0] === index
      const pinStart = box.top - textTop
      const pinEnd = box.bottom - textTop - heights[index]!
      // A chapter's first step opens where the screen moves slots; the next one halfway through the swap
      const from = index === 0 ? Number.NEGATIVE_INFINITY : first ? (railTops[chapter - 1]!.end + railTops[chapter]!.start - vh) / 2 : pinStart - heights[index - 1]! / 2
      const typeStart = first ? pinStart - slotHeight * 0.3 : from
      return { from, typeStart, typeEnd: Math.max(typeStart + 40, pinEnd - Math.min(100, (pinEnd - pinStart) * 0.1)), pinEnd, height: heights[index]! }
    }),
    travel: {
      start: Math.min(head.top + y - vh * 0.4, end - vh * 0.25),
      end,
      x: head.left - restLeft,
      y: head.top + y - restTop,
      scale: big / size
    },
    leave: railTops.at(-1)!.end - slotTop - slotHeight,
    beats: [...el.querySelectorAll<HTMLElement>('.ds-beat > p')].map(line => ({ top: top + line.offsetTop, height: line.offsetHeight }))
  }
}

// The step being read, and the slot the screen sits in, from the scroll alone
function track() {
  if (!geo) {
    return
  }
  const y = scrollY
  let index = 0
  geo.steps.forEach((step, i) => {
    if (step.from <= y) {
      index = i
    }
  })
  active.value = index
  dock.value = chapterOf(index)
}

/*
 * The count rolls to its new number, and at 0 the 0 pops with a teal glow. Which number it rolls to
 * goes by the scroll (which steps are written), so scrolling back rolls it up again.
 */
let gsap: typeof Gsap | undefined
const roll = { value: remaining.value }
let popping: ReturnType<typeof Gsap.timeline> | undefined
function pop() {
  const count = counter()
  const number = count?.querySelector('.ds-tally b')
  const glow = count?.querySelector('.ds-glow')
  const words = count?.querySelector('.ds-tally-main')
  if (!gsap || !number || !glow || !words) {
    return
  }
  popping?.kill()
  popping = gsap.timeline()
    .fromTo(number, { scale: 1 }, { scale: 1.6, duration: 0.16, ease: 'power2.out' })
    .to(number, { scale: 1, duration: 0.7, ease: 'elastic.out(1, .4)' })
    .fromTo(glow, { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 2.2, duration: 0.9, ease: 'power2.out' }, 0)
    .fromTo(words, { textShadow: '0 0 0px rgb(94 234 212 / 0)' }, { textShadow: '0 0 18px rgb(94 234 212 / .85)', duration: 0.3, ease: 'power1.out', yoyo: true, repeat: 1 }, 0.05)
}
watch(remaining, (to, from) => {
  if (!gsap || reduced.value) {
    shown.value = to
    return
  }
  if (to > 0) {
    popping?.progress(1).kill()
    popping = undefined
  }
  gsap.to(roll, {
    value: to,
    duration: 0.7,
    ease: 'power3.out',
    overwrite: true,
    onUpdate: () => {
      shown.value = Math.round(roll.value)
    },
    onComplete: () => {
      if (to === 0 && from > 0) {
        pop()
      }
    }
  })
})

let media: ReturnType<typeof Gsap.matchMedia> | undefined
let unwatch: (() => void) | undefined
let unmounted = false
onMounted(async () => {
  const { gsap: loaded, ScrollTrigger } = await loadGsap()
  if (unmounted) {
    return
  }
  gsap = loaded
  docked.value = true
  await nextTick()
  media = gsap.matchMedia()
  media.add({ motion: '(prefers-reduced-motion: no-preference)', calm: '(prefers-reduced-motion: reduce)', phone: PHONE }, (context) => {
    const { motion, phone } = context.conditions as { motion: boolean, phone: boolean }
    reduced.value = !motion
    roll.value = remaining.value
    shown.value = remaining.value
    layout()
    ScrollTrigger.addEventListener('refreshInit', layout)
    const count = counter()!
    const lines = [...root.value!.querySelectorAll<HTMLElement>('.ds-beat > p')]
    const texts = [...root.value!.querySelectorAll<HTMLElement>('.ds-text')]
    const g = () => geo!

    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: track, onRefresh: track })
    track()

    if (!motion) {
      // Still: the counter waits above the screen and only its number changes; the lines stay put
      gsap!.set(count, { visibility: 'visible' })
      return () => ScrollTrigger.removeEventListener('refreshInit', layout)
    }

    // The title shrinks and travels to its spot above the screen, then rides with it. The title
    // shows until the counter has left it, so the hand-off has no jump.
    const travel: { tween?: ReturnType<typeof Gsap.fromTo> } = {}
    travel.tween = gsap!.fromTo(count, {
      x: () => g().travel.x,
      y: () => g().travel.y,
      scale: () => g().travel.scale
    }, {
      x: 0,
      y: 0,
      scale: 1,
      ease: 'power2.inOut',
      scrollTrigger: { start: () => g().travel.start, end: () => g().travel.end, scrub: 0.8, invalidateOnRefresh: true },
      onUpdate: () => {
        // Its first render comes before `travel` is set, at the start
        const away = (travel.tween?.progress() ?? 0) > 0
        count.style.visibility = away ? 'visible' : 'hidden'
        if (title) {
          title.style.visibility = away ? 'hidden' : ''
        }
      }
    })
    // At 0 it fades out as the screen leaves after the last step
    gsap!.fromTo(count, { opacity: 1 }, {
      opacity: 0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { start: () => g().leave, end: () => g().leave + g().vh * 0.35, scrub: true, invalidateOnRefresh: true }
    })

    // Each step's script, scrubbed through while it's pinned
    props.steps.forEach((_, index) => {
      const state = { p: 0 }
      gsap!.to(state, {
        p: 1,
        ease: 'none',
        scrollTrigger: { start: () => g().steps[index]!.typeStart, end: () => g().steps[index]!.typeEnd, scrub: 0.5, invalidateOnRefresh: true },
        onUpdate: () => {
          progress.value[index] = state.p
        }
      })
    })

    // The lines between chapters lag the page by a quarter, and fade in and out in their gap
    lines.forEach((line, index) => {
      const lag = () => 0.125 * (g().vh + g().beats[index]!.height)
      gsap!.timeline({
        scrollTrigger: {
          start: () => g().beats[index]!.top - g().vh,
          end: () => g().beats[index]!.top + g().beats[index]!.height,
          scrub: 0.5,
          invalidateOnRefresh: true
        }
      })
        .fromTo(line, { y: () => -lag() }, { y: lag, duration: 1, ease: 'none' }, 0)
        .fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' }, 0.08)
        .to(line, { opacity: 0, duration: 0.25, ease: 'power1.in' }, 0.62)
    })

    // On phones each card fades as it goes under the screen
    if (phone) {
      texts.forEach((text, index) => {
        gsap!.fromTo(text, { opacity: 1 }, {
          opacity: 0,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { start: () => g().steps[index]!.pinEnd, end: () => g().steps[index]!.pinEnd + Math.min(90, g().steps[index]!.height), scrub: true, invalidateOnRefresh: true }
        })
      })
    }

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', layout)
      title?.style.removeProperty('visibility')
    }
  })
  unwatch = refreshOnLayout(ScrollTrigger)
  ScrollTrigger.refresh()
})
onBeforeUnmount(() => {
  unmounted = true
  media?.revert()
  unwatch?.()
  popping?.kill()
  gsap?.killTweensOf(roll)
  title?.style.removeProperty('visibility')
})
</script>

<template>
  <div
    ref="root"
    class="ds"
    :data-screen="screen"
  >
    <div
      v-for="(chapter, c) in chapters"
      :key="c"
      class="ds-rail"
    >
      <div class="ds-slot">
        <div
          ref="docks"
          class="ds-dock"
          :data-chapter="c"
        >
          <Teleport
            v-if="c === 0"
            :to="dockTo"
            :disabled="!docked || !dockTo"
          >
            <div class="ds-stage">
              <div
                class="ds-count"
                aria-hidden="true"
              >
                <p class="ds-tally">
                  <template v-if="shown">
                    {{ `${labels.only} ` }}
                  </template><span class="ds-tally-main"><b>{{ shown }}<i class="ds-glow" /></b>{{ ` ${shown === 1 ? labels.unitOne : labels.unit}` }}</span><span class="ds-tally-end">{{ ` ${labels.go}` }}</span>
                </p>
              </div>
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
                      :rows="opened(apiTreeOpen)"
                      :head="{ label: labels.back, logos: ['symfony', 'api-platform'] }"
                    />
                    <DevTree
                      :rows="opened(appTreeOpen)"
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
          </Teleport>
        </div>
      </div>
    </div>
    <ol class="ds-steps">
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        :data-step="index"
        :class="{ 'ds-on': index === active }"
      >
        <div class="ds-body">
          <div class="ds-text">
            <b class="ds-num">{{ index + 1 }}</b>
            <h3>{{ step.title }}</h3>
            <NightHtml
              as="p"
              :html="step.text"
            />
          </div>
          <div
            class="ds-scrub"
            :style="{ '--run': RUN[SCREENS[index] ?? 'term'] }"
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
    <p class="sr-only">
      {{ labels.total.replace('{n}', String(total)) }}
    </p>
  </div>
</template>
