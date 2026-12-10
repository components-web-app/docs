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
type Labels = { visitor: string, editor: string, address: string, screen: string, back: string, front: string, code: string, result: string, see?: string, only: string, unit: string, unitOne: string, go: string, total: string }
const props = defineProps<{ steps: Step[], samples: Record<string, CodeSample>, labels: Labels }>()

const SCREENS = ['term', 'lit', 'gen', 'php', 'vue', 'add', 'style', 'publish'] as const
type Screen = typeof SCREENS[number]
// The longest a file takes to type, in seconds; terminals keep their scripts' cadence, faster
const TYPE_MAX = 2.5
const SPEED = 2
// What a step's code does plays at its own pace, so the client's clicks can be followed
const RESULT_SPEED = 1
const TERMINALS: Screen[] = ['term', 'gen']
const PHONE = '(max-width: 700px)'

const chapters = computed(() => storyChapters(props.steps))
const chapterOf = (index: number) => chapters.value.findIndex(chapter => chapter.includes(index))
const active = ref(0)
// The chapter whose slot holds the screen
const dock = ref(0)
const docked = ref(false)
// The screen and the lines show once the script has placed them; without JavaScript, in the flow
const ready = ref(false)
const NOSCRIPT = '<style>.ds .ds-rail { position: static; visibility: visible; opacity: 1 } .ds .ds-beat p { visibility: visible }</style>'
const reduced = ref(false)
// How far each step's script has played, in its own ms, and whether its code is written
const clock = ref<number[]>(props.steps.map(() => 0))
const done = ref<boolean[]>(props.steps.map(() => false))
const screen = computed<Screen>(() => SCREENS[active.value] ?? 'term')
// The result's window crossfades only when its page changes: /cheeses (steps 5 and 6), then the Suluguni product page (steps 7 and 8)
const scene = computed(() => result.value === 'inline' || result.value === 'add' ? 'cheeses' : 'product')
const sample = (name: string) => props.samples[name]

/*
 * A code step types its code with the scroll, and stays on it once it's written. What the code does
 * waits for the reader: the switch above the screen invites them to see it, and the first time they
 * do, the result plays on its own clock at real speed, then holds its last frame. After that the
 * switch flips freely, and each step keeps the reader's choice as they scroll back and on.
 */
type Face = 'code' | 'result'
const MORPH = 500
// Step 4: once Sign.php has its column, a terminal slides in under it to migrate and ask the API
const MIGRATE = 600
const codeEnd = ref<number>()
const chosen = ref<(Face | undefined)[]>(props.steps.map(() => undefined))
// Each step's result: whether the reader has opened it, and how far it has played
const looked = ref<boolean[]>(props.steps.map(() => false))
const resultClock = ref<number[]>(props.steps.map(() => 0))
const resultPlays: (ReturnType<typeof Gsap.to> | undefined)[] = []
watch(screen, () => {
  codeEnd.value = undefined
})
const result = computed(() => ({ vue: 'inline', add: 'add', style: 'style', publish: 'publish' } as const)[screen.value as 'vue'])
// Until the editor has measured its file, a guess at how long its typing takes
const typed = computed(() => codeEnd.value ?? 4000)
// Step 6: after Sign.vue, a pause, then the second file opens under it and its line is typed
const ALSO_GAP = 300
const ALSO = ALSO_GAP + 1800
// A step's script, in ms: how long its code takes to type, and the whole of it
function script(name: Screen) {
  const code = name === screen.value ? typed.value : 4000
  switch (name) {
    case 'term': return { typing: timeTerm(createTerminal).end + 300, total: timeTerm(createTerminal).end + 300 }
    case 'lit': return { typing: 1000, total: 1000 }
    case 'gen': return { typing: timeTerm(componentTerminal).end + 300, total: timeTerm(componentTerminal).end + 300 }
    case 'php': return { typing: code, total: code + MIGRATE + timeTerm(migrateTerminal).end + 300 }
    case 'publish': return { typing: 0, total: ADMIN_END.publish }
    // Then PrimaryPage.vue's one line, under Sign.vue
    case 'add': return { typing: code + ALSO, total: code + ALSO }
    default: return { typing: code, total: code }
  }
}
// With reduced motion every step is shown finished
const t = computed(() => reduced.value ? 1e9 : (clock.value[active.value] ?? 0))
const face = computed<Face>(() => chosen.value[active.value] ?? 'code')
function pick(next: Face) {
  const index = active.value
  chosen.value[index] = next
  const scene = result.value
  if (next !== 'result' || looked.value[index] || !scene) {
    return
  }
  // The first look plays the result through, after the crossfade; with reduced motion, its last frame
  looked.value[index] = true
  if (reduced.value || !gsap) {
    resultClock.value[index] = 1e9
    return
  }
  const state = { t: -MORPH }
  resultPlays[index] = gsap.to(state, {
    t: ADMIN_END[scene],
    duration: (ADMIN_END[scene] + MORPH) / 1000 / RESULT_SPEED,
    ease: 'none',
    onUpdate: () => {
      resultClock.value[index] = state.t
    }
  })
}
// Once the code is written, until the reader has looked, the switch asks them to
const inviting = computed(() => !!result.value && screen.value !== 'publish' && !looked.value[active.value] && (reduced.value || !!done.value[active.value]) && face.value === 'code')
const resultT = computed(() => screen.value === 'publish' ? t.value : resultClock.value[active.value] ?? 0)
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

// The file a step types: one file grows, one effect at a time
const editor = computed(() => {
  const edit = STORY_EDITS[screen.value]
  return edit && { from: sample(edit.from ?? edit.base ?? ''), to: sample(edit.to), path: edit.path }
})
const also = computed(() => {
  const edit = STORY_EDITS[screen.value]?.also
  return edit && { from: sample(edit.from ?? ''), to: sample(edit.to), path: edit.path }
})
const alsoT = computed(() => t.value - typed.value - ALSO_GAP)
const opening = computed(() => !!also.value && (t.value >= 1e9 || (codeEnd.value !== undefined && alsoT.value >= 0)))
// A finished step shows its terminal whether or not its editor has measured yet
const migrating = computed(() => screen.value === 'php' && (t.value >= 1e9 || (codeEnd.value !== undefined && t.value >= codeEnd.value + MIGRATE)))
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

// Every screen keeps the stage's one height, code or result, so nothing beside it moves. On a code
// step the play button sits in the screen's own box, under its window
/*
 * How far a step's text rises past the pinned screen, in windows: the scroll it has to play. The
 * terminals print the most, so they hold longer. Each step sets --ds-travel for its own line's gap.
 */
const TRAVEL: Partial<Record<Screen, number>> = { term: 0.6, gen: 0.5 }
const travelOf = (index: number) => TRAVEL[SCREENS[index] ?? 'term'] ?? 0.35
const working = computed(() => !['term', 'lit'].includes(screen.value))

/*
 * Lines left to write: the code steps' new lines, counted from the same files the editor types. The
 * title's "{n} lines of code" leaves it as the reader scrolls on, shrinking to a counter above the
 * screen, which counts down as each step's code is written. At 0 it pops, and it fades out as the
 * screen leaves after the last step.
 */
const written = computed(() => storyLines(props.samples))
const total = computed(() => Object.values(written.value).reduce((sum, count) => sum + count, 0))
// A step's lines count once its code is typed and the reader is at it or past it
function writtenBy(index: number) {
  return index <= active.value && (reduced.value || Boolean(done.value[index]))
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
  steps: { from: number, typeStart: number, pinEnd: number, height: number }[]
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
  const slotTop = parseFloat(getComputedStyle(slot).top) || 0
  const row = parseFloat(getComputedStyle(slot).paddingTop) || 0
  // The screen sits in one slot at a time, so a slot's height is measured from the screen
  const slotHeight = row + stage.offsetHeight
  const top = el.getBoundingClientRect().top + y
  const tops = texts.map(text => text.getBoundingClientRect().top + y)
  const heights = texts.map(text => text.offsetHeight)
  const centres = tops.map((at, index) => at + heights[index]! / 2)
  /*
   * The steps' text scrolls with the page, and the screen pins while it passes. On a computer the
   * screen comes up level with its chapter's first text, the two centred on each other, and pins
   * there; the text goes on up, and the screen leaves once the last text is well above its middle. On a phone it pins with the first card in view under it, and leaves
   * once the last has gone under it.
   */
  const card = slotTop + slotHeight + 12
  // The screen's own middle: the play button's row under it doesn't count
  const screenHeight = stage.querySelector<HTMLElement>('.ds-screen')?.offsetHeight ?? slotHeight - row
  const middle = phone ? (card + vh) / 2 : slotTop + row + screenHeight / 2
  // How far the text rises past the pinned screen, the scroll a step has to play (travelOf)
  const travel = (index: number) => vh * travelOf(index)
  const startLine = (index: number) => phone ? card + heights[index]! / 2 + 60 : middle
  const endLine = (index: number) => phone ? card - 10 : middle - travel(index)
  // The screen, and the count's row above it, come up clear of the title: the steps start low
  // enough for that
  const list = el.querySelector<HTMLElement>('.ds-steps')!
  const lead = parseFloat(list.style.getPropertyValue('--ds-lead')) || 0
  const clear = title.getBoundingClientRect().bottom + y + (phone ? 24 : 40)
  const want = Math.max(0, lead + clear - (centres[0]! - startLine(0) + slotTop))
  /*
   * Set once from this measure, never by measuring again straight away: during a refresh the page
   * doesn't lay out again, so a second measure saw the old gap and added it twice, and each refresh
   * after flipped the gap and moved everything under the title by itself. The steps move by the
   * change, so their measures do too
   */
  const shift = Math.abs(want - lead) > 0.5 ? want - lead : 0
  if (shift) {
    list.style.setProperty('--ds-lead', `${want}px`)
    tops.forEach((_, index) => {
      tops[index]! += shift
      centres[index]! += shift
    })
  }
  const railTops = chapters.value.map((chapter, c) => {
    const first = chapter[0]!
    const start = centres[first]! - startLine(first) + slotTop
    const end = Math.max(start + slotHeight, centres[chapter.at(-1)!]! - endLine(chapter.at(-1)!) + slotTop + slotHeight)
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

  geo = {
    vh,
    steps: centres.map((centre, index) => {
      const chapter = chapterOf(index)
      const first = chapters.value[chapter]![0] === index
      const pinStart = centre - startLine(index)
      // Where it goes under the screen on a phone; where the screen would leave it on a computer
      const pinEnd = phone ? tops[index]! - card : centre - endLine(index)
      // A chapter's first step opens where the screen moves slots; the next one as it nears the middle
      const from = index === 0 ? Number.NEGATIVE_INFINITY : first ? (railTops[chapter - 1]!.end + railTops[chapter]!.start - vh) / 2 : centre - middle - vh * 0.2
      // Its script starts once its screen has pinned, so nothing in it changes while it's still moving
      const typeStart = Math.max(from, pinStart)
      return { from, typeStart, pinEnd, height: heights[index]! }
    }),
    travel: {
      start: Math.min(head.top + y - vh * 0.4, end - vh * 0.25),
      end,
      x: head.left - restLeft,
      y: head.top + y - restTop,
      scale: big / size
    },
    leave: railTops.at(-1)!.end - slotTop - slotHeight,
    beats: [...el.querySelectorAll<HTMLElement>('.ds-beat > p')].map(line => ({ top: top + line.offsetTop + shift, height: line.offsetHeight }))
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
watch(remaining, (to) => {
  // Until the story shows, and with reduced motion, the number is just set
  if (!gsap || reduced.value || !ready.value) {
    gsap?.killTweensOf(roll)
    roll.value = to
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
      const next = Math.round(roll.value)
      // It pops the moment it shows 0
      if (next === 0 && shown.value > 0) {
        nextTick(pop)
      }
      shown.value = next
    }
  })
})

/*
 * Scrolling on never leaves a step half typed: by 90% of the way through its pin, its typing has
 * reached at least as far as the scroll has, so the code (and the back-end step's migration) is
 * written before the screen leaves. What the code does then plays at its own pace. Playing
 * on its own, it may get there sooner; scrolling back doesn't wind it back.
 */
function keepUp(index: number, progress: number) {
  const timeline = plays[index]
  const span = spans[index]
  if (!timeline || !span || ended.value[index] || paused.value[index]) {
    return
  }
  const floor = Math.min(1, progress / 0.9) * span.goal
  if (floor <= span.from) {
    return
  }
  const time = floor <= span.typing
    ? span.seconds * (floor - span.from) / Math.max(1, span.typing - span.from)
    : span.seconds + (floor - span.typing) / 1000 / span.after
  if (timeline.time() < time) {
    timeline.time(time)
  }
}

/*
 * Each step's script plays once, to the end, the first time its step comes in, and then stays
 * finished: scrolling back and on again shows its end. Scrolling on before it ends finishes it at
 * once. A terminal can be replayed.
 */
const plays: (ReturnType<typeof Gsap.timeline> | undefined)[] = []
// Each play's clock: where it started, where its code is written and how long that takes, and the pace after
const spans: ({ from: number, typing: number, seconds: number, after: number, goal: number } | undefined)[] = []
/*
 * True from the start until the reader first scrolls: a page opened already scrolled (a reload, a
 * link) shows the step in view finished, even when the page measures again later (fonts, pictures)
 * and only then finds which step that is
 */
let booting = true
const READER = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
const scrolled = () => {
  booting = false
  for (const type of [...READER, 'scroll']) {
    removeEventListener(type, scrolled, { capture: true })
  }
}
const ended = ref<boolean[]>(props.steps.map(() => false))
const paused = ref<boolean[]>(props.steps.map(() => false))
// The button at the bottom right of the screen: pause while a step plays, play when paused, replay at its end
const control = computed(() => ended.value[active.value] ? 'replay' : paused.value[active.value] ? 'play' : 'pause')
function toggle() {
  const index = active.value
  const timeline = plays[index]
  if (ended.value[index] || !timeline) {
    replay(index)
  } else if (paused.value[index]) {
    paused.value[index] = false
    timeline.play()
  } else {
    paused.value[index] = true
    timeline.pause()
  }
}
function play(index: number) {
  for (let earlier = 0; earlier < index; earlier++) {
    finish(earlier)
  }
  if (!ended.value[index] && !plays[index]) {
    start(index)
  }
}
function start(index: number, from = 0) {
  const name = SCREENS[index] ?? 'term'
  const { typing, total } = script(name)
  const state = { t: from }
  const timeline = gsap!.timeline({
    onUpdate: () => {
      clock.value[index] = state.t
      done.value[index] ||= state.t >= typing
    },
    onComplete: () => {
      ended.value[index] = true
    }
  })
  // Everything runs at twice its script's pace, its rhythm kept; a file types in 2.5s at most
  const after = ['vue', 'add', 'style', 'publish'].includes(name) ? RESULT_SPEED : SPEED
  const whole = Math.min(TERMINALS.includes(name) ? Number.POSITIVE_INFINITY : TYPE_MAX, typing / 1000 / SPEED)
  const seconds = typing > from ? whole * (typing - from) / typing : 0
  // The scroll keeps the code up to date; the back-end step's migration too, as it's a terminal
  spans[index] = { from, typing: Math.max(typing, from), seconds, after, goal: name === 'php' ? total : typing }
  if (typing > from) {
    timeline.to(state, { t: typing, duration: seconds, ease: 'none' })
  }
  if (total > Math.max(typing, from)) {
    timeline.to(state, { t: total, duration: (total - Math.max(typing, from)) / 1000 / after, ease: 'none' })
  }
  plays[index] = timeline
}
// A step's timeline starts before its editor has measured its file, on a guess at how long the typing
// takes. Once the editor says, the step carries on from where it is to its true end.
watch(codeEnd, (end) => {
  const index = active.value
  if (end === undefined || !gsap || clock.value[index]! >= 1e9) {
    return
  }
  if (ended.value[index]) {
    clock.value[index] = script(SCREENS[index] ?? 'term').total
  } else if (plays[index]) {
    const wasPaused = paused.value[index]
    plays[index]!.kill()
    start(index, clock.value[index] ?? 0)
    if (wasPaused) {
      plays[index]!.pause()
    }
  }
})
function finish(index: number) {
  plays[index]?.progress(1).kill()
  plays[index] = undefined
  paused.value[index] = false
  clock.value[index] = 1e9
  done.value[index] = true
  ended.value[index] = true
}
function replay(index: number) {
  plays[index]?.kill()
  ended.value[index] = false
  paused.value[index] = false
  clock.value[index] = 0
  // The step starts over on its code, and its result waits to be asked for again
  resultPlays[index]?.kill()
  chosen.value[index] = undefined
  looked.value[index] = false
  resultClock.value[index] = 0
  start(index)
}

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
  if (unmounted || !root.value) {
    return
  }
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
    // shows until the counter has left it, so the hand-off has no jump; the swap is part of the
    // timeline, so it's always where the scroll says
    const travel = gsap!.timeline({
      scrollTrigger: { start: () => g().travel.start, end: () => g().travel.end, scrub: 0.8, invalidateOnRefresh: true }
    })
    travel.fromTo(count, {
      x: () => g().travel.x,
      y: () => g().travel.y,
      scale: () => g().travel.scale
    }, { x: 0, y: 0, scale: 1, duration: 1, ease: 'power2.inOut' }, 0)
      .fromTo(count, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001, ease: 'none' }, 0)
    if (title) {
      travel.fromTo(title, { visibility: 'visible' }, { visibility: 'hidden', duration: 0.001, ease: 'none' }, 0)
    }
    // At 0 it fades out as the screen leaves after the last step
    gsap!.fromTo(count, { opacity: 1 }, {
      opacity: 0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { start: () => g().leave, end: () => g().leave + g().vh * 0.35, scrub: true, invalidateOnRefresh: true }
    })

    // Each step's script plays at its own pace once the step comes in, finishes at once if the reader
    // scrolls on, and runs back if they scroll back above it
    props.steps.forEach((_, index) => {
      ScrollTrigger.create({
        start: () => g().steps[index]!.typeStart,
        end: () => g().steps[index]!.pinEnd,
        invalidateOnRefresh: true,
        // Scrolling down into it plays it, unless the page opened already scrolled to it or past it
        onEnter: () => booting && scrollY > 8 ? finish(index) : play(index),
        // Coming to it from below shows its end. Scrolling on, it keeps playing; the next step's
        // start finishes it, by when its screen has gone
        onEnterBack: () => finish(index),
        onUpdate: self => keepUp(index, self.progress)
      })
    })

    // The lines between chapters lag the page by a quarter, and fade in and out in their gap
    lines.forEach((line, index) => {
      // Tied to the scroll exactly, so it never lags behind a wheel notch and springs back. On a
      // phone it lags less and goes sooner, so the next screen coming up never catches it
      const lag = () => (phone ? 0.06 : 0.125) * (g().vh + g().beats[index]!.height)
      gsap!.timeline({
        scrollTrigger: {
          start: () => g().beats[index]!.top - g().vh,
          end: () => g().beats[index]!.top + g().beats[index]!.height,
          scrub: true,
          invalidateOnRefresh: true
        }
      })
        .fromTo(line, { y: () => -lag() }, { y: lag, duration: 1, ease: 'none' }, 0)
        .fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' }, 0)
        .to(line, { opacity: 0, duration: 0.25, ease: 'power1.in' }, phone ? 0.55 : 0.7)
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
      plays.forEach(timeline => timeline?.kill())
      plays.length = 0
    }
  })
  unwatch = refreshOnLayout(ScrollTrigger)
  ScrollTrigger.refresh()
  // Opened already scrolled into the story (a reload, a link): the step in view, and every one
  // before it, shows its end at once
  track()
  if (scrollY > 8 && !reduced.value) {
    for (let index = 0; index <= active.value; index++) {
      finish(index)
    }
  }
  // The reader's hand on the wheel, screen, keys or scrollbar ends it at once
  for (const type of READER) {
    addEventListener(type, scrolled, { passive: true, capture: true })
  }
  // Opened at the top, once the page has loaded and its fonts are in, any scroll is the reader's (a
  // script's too). Opened part-way down, only the reader's hand counts: the browser restores a reload's
  // place without one. Caught on the way down, before the story's own scroll handling sees it
  const settled = document.readyState === 'complete' ? Promise.resolve() : new Promise(done => addEventListener('load', () => done(undefined), { once: true }))
  settled.then(() => document.fonts?.ready).then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!unmounted && booting && scrollY <= 8) {
      addEventListener('scroll', scrolled, { passive: true, capture: true })
    }
  })))
  requestAnimationFrame(() => {
    ready.value = true
  })
})
onBeforeUnmount(() => {
  unmounted = true
  scrolled()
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
    :class="{ 'ds-ready': ready }"
    :data-screen="screen"
  >
    <!-- eslint-disable-next-line vue/no-v-html -->
    <noscript v-html="NOSCRIPT" />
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
                  :css="ready"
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
                              :class="{ 'ds-stack': screen === 'php' || !!also, 'ds-also': !!also, 'ds-run': migrating || opening }"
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
                              <div
                                v-else-if="also"
                                class="ds-under"
                              >
                                <DevEditor
                                  v-if="opening"
                                  v-bind="also"
                                  :t="alsoT"
                                  @touch="pick('code')"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </Transition>
                    </div>
                    <!-- The first time a step's code is written, one clear way to its result -->
                    <Transition
                      name="ds-see"
                      type="transition"
                    >
                      <button
                        v-if="inviting"
                        type="button"
                        class="ds-see"
                        @click="pick('result')"
                      >
                        {{ labels.see ?? 'See the result' }}
                        <UIcon
                          name="i-heroicons-arrow-right-20-solid"
                          aria-hidden="true"
                        />
                      </button>
                    </Transition>
                    <div
                      v-if="!reduced && docked"
                      class="ds-controls ds-follow"
                    >
                      <HomePlayButton
                        class="ds-play"
                        :state="control"
                        :name="steps[active]?.title"
                        @click="toggle"
                      />
                    </div>
                  </div>
                </Transition>
              </figure>
              <!-- Under the window on a code step (in the screen, below); here, the row's room, and the button on the others -->
              <div
                v-if="!reduced && docked"
                class="ds-controls"
              >
                <HomePlayButton
                  v-if="!working"
                  class="ds-play"
                  :state="control"
                  :name="steps[active]?.title"
                  @click="toggle"
                />
                <i
                  v-else
                  class="ds-play-room"
                />
              </div>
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
        :style="{ '--ds-travel': `${travelOf(index) * 100}svh` }"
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
