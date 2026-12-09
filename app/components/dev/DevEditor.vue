<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * A file in an editor. The lines `to` adds to `from` (every line of a `fresh` file) are laid out
 * blank from the start and typed in, top to bottom, so nothing below them moves; boilerplate appears
 * at once and stays dim. When a block is out of view, the file scrolls to it as it starts. `peek` is a
 * second file, shown in its own tab for a moment once the typing is done. `end` says when it's all
 * done (the story scrolls `t` through it), and `fit` how tall the window needs to be for the whole file.
 */
const props = defineProps<{
  to?: CodeSample
  from?: CodeSample
  path: string
  t: number
  start?: number
  fresh?: boolean
  peek?: { to?: CodeSample, path: string }
}>()
const emit = defineEmits<{ end: [ms: number], fit: [px: number], touch: [] }>()

const uid = useId()
const PER_CHAR = 15
// The peeked file stays in front for this long, in the step's scrolled time
const PEEK = 1800
// Lines that are only scaffolding, and the comment saying what a file is: shown at once, and dim
// Closing lines appear at once too; the lines that matter are followed by a pause
const INSTANT = /^\s*(<\/|[})\]]|\/>|$)/
const KEY = /defineCwaConfig|useCwaComponent|InlineEdit|Column|styles:/
const SCROLL = 150
const text = (sample?: CodeSample) => sample?.text.split('\n') ?? []
// The namespace and imports start folded into one row, as an editor folds them; the reader can open them
const open = ref(false)
function shown(sample?: CodeSample) {
  const lines = text(sample)
  const fold = open.value ? undefined : codeFold(sample?.text)
  return fold ? [...lines.slice(0, fold.start), fold.label, ...lines.slice(fold.end + 1)] : lines
}
const file = (name: string) => name.split('/').pop()

// How many lines fit, measured on the screen rather than the window, so the window can fit its file.
// A file too long for the screen has its lines drawn closer together, down to a point, so all of it shows.
const pre = useTemplateRef<HTMLElement>('pre')
const rows = ref(18)
const lineHeight = ref(22)
function measure() {
  const screen = pre.value?.closest<HTMLElement>('.ds-work')
  if (!pre.value || !screen) {
    return
  }
  const style = getComputedStyle(pre.value)
  const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  const bar = pre.value.closest('.ds-editor')?.querySelector<HTMLElement>('.ds-tabbar')?.offsetHeight ?? 0
  const room = screen.clientHeight - (parseFloat(getComputedStyle(screen).getPropertyValue('--room')) || 0) - bar - 2 - padding
  wrap.value = style.whiteSpace === 'pre-wrap'
    ? { width: pre.value.clientWidth - (parseFloat(style.getPropertyValue('--gutter')) || 52) - 16, ch: charWidth(style) }
    : undefined
  const count = Math.max(rowsOf(shown(props.to)), rowsOf(shown(props.peek?.to)))
  const line = parseFloat(style.getPropertyValue('--line')) || 22
  // On phones lines stay a readable size and the file scrolls to what's being typed; some lines wrap
  lineHeight.value = wrap.value ? line : Math.min(line, Math.max(line - 7, Math.floor(room / count)))
  rows.value = Math.max(3, Math.floor(room / lineHeight.value * (wrap.value ? 0.7 : 1)))
  chrome.value = bar + padding + 2
  fit()
}
// On phones long lines wrap (white-space: pre-wrap), each wrapped row hanging 2ch in: how many rows a file takes
const wrap = ref<{ width: number, ch: number }>()
function rowsOf(lines: string[]) {
  const room = wrap.value
  if (!room) {
    return lines.length
  }
  return lines.reduce((sum, line) => {
    const indent = line.length - line.trimStart().length
    const first = Math.max(8, Math.floor(room.width / room.ch) - indent)
    const rest = line.trim().length - first
    return sum + 1 + (rest > 0 ? Math.ceil(rest / Math.max(8, first - 2)) : 0)
  }, 0)
}
function charWidth(style: CSSStyleDeclaration) {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) {
    return parseFloat(style.fontSize) * 0.6
  }
  context.font = `${style.fontSize} ${style.fontFamily}`
  return context.measureText('0000000000').width / 10
}
// The window is as tall as the file in front: the peeked file when it's shown
const chrome = ref(0)
function fit() {
  const count = rowsOf(shown(peeking.value ? props.peek?.to : props.to))
  emit('fit', Math.ceil(chrome.value + count * lineHeight.value))
}
let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(pre.value!.closest('.ds-work')!)
})
onBeforeUnmount(() => observer?.disconnect())

const plan = computed(() => {
  const after = text(props.to)
  const added = props.fresh ? new Set(Array.from(after.keys()).filter(index => after[index]!.trim())) : props.from ? addedLines(text(props.from), after) : new Set<number>()
  const order = [...added].sort((a, b) => a - b)
  // Blocks of lines typed one after another
  const blocks: number[][] = []
  for (const index of order) {
    const block = blocks.at(-1)
    if (block && index - block.at(-1)! <= 3) {
      block.push(index)
    } else {
      blocks.push([index])
    }
  }
  const at = new Map<number, [start: number, length: number]>()
  const shifts: [time: number, shift: number][] = []
  let shift = 0
  let time = props.start ?? 500
  for (const block of blocks) {
    const first = block[0]!
    const last = block.at(-1)!
    if (first < shift || last >= shift + rows.value) {
      shift = Math.max(0, Math.min(first - 2, after.length - rows.value))
      shifts.push([time, shift])
      time += SCROLL
    }
    for (const index of block) {
      const line = after[index]!
      const instant = BOILERPLATE.test(line) || INSTANT.test(line)
      const length = instant ? 1 : Math.max(1, line.trim().length)
      at.set(index, [time, length])
      time += (instant ? 40 : length * PER_CHAR + 40) + (KEY.test(line) ? 300 : 0)
    }
    time += 150
  }
  return { at, shifts, end: time }
})
// The second tab shows for a moment once the typing is done; a reader who picks a tab gets that file, finished
const picked = ref<'main' | 'peek'>()
const peeking = computed(() => !!props.peek && (picked.value ? picked.value === 'peek' : props.t >= plan.value.end + 300))
const done = computed(() => !!picked.value)
const tabs = useTemplateRef<HTMLButtonElement[]>('tabs')
function choose(which: 'main' | 'peek', focus = false) {
  picked.value = which
  emit('touch')
  if (focus) {
    nextTick(() => tabs.value?.[which === 'peek' ? 1 : 0]?.focus())
  }
}
function arrow(event: KeyboardEvent) {
  if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault()
    const next = event.key === 'Home' ? 'main' : event.key === 'End' ? 'peek' : peeking.value ? 'main' : 'peek'
    choose(next, true)
  }
}

const shift = computed(() => {
  let current = 0
  for (const [time, value] of plan.value.shifts) {
    if (props.t >= time) {
      current = value
    }
  }
  return current
})

// The file scrolls itself to what's being typed, until the reader scrolls it
const following = ref(true)
function go(smooth: boolean) {
  if (!pre.value || !following.value) {
    return
  }
  // Scrolled to the line itself, as wrapped lines take more than one row (a folded line scrolls to its fold)
  const fold = open.value ? undefined : codeFold(props.to?.text)
  const at = fold && shift.value >= fold.start && shift.value <= fold.end ? fold.start : shift.value
  const line = pre.value.querySelector<HTMLElement>(`code > span[data-n="${at + 1}"]`)
  const top = peeking.value || !line ? 0 : line.offsetTop - parseFloat(getComputedStyle(pre.value).paddingTop)
  ownUntil = performance.now() + (smooth ? 700 : 50)
  pre.value.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
}
// Only when the file itself moved: a wheel over it that scrolls the page instead changes nothing,
// and neither does the file's own scrolling to the typed line
let ownUntil = 0
function readerScrolled() {
  const before = pre.value?.scrollTop
  requestAnimationFrame(() => {
    if (pre.value && pre.value.scrollTop !== before && performance.now() > ownUntil) {
      following.value = false
    }
  })
}
function latest() {
  following.value = true
  go(true)
}
watch([shift, peeking], () => go(true))
// The story maps its scroll onto this, so it hears again whenever the plan changes (a remeasure)
watch(() => plan.value.end, end => emit('end', end + (props.peek ? PEEK : 0)), { immediate: true })
watch(peeking, fit)
watch(open, () => nextTick(measure))
onMounted(() => go(false))

const lines = computed(() => {
  if (peeking.value) {
    return (props.peek!.to?.lines ?? []).map((line, index) => ({ ...line, caret: false, lit: false, dim: BOILERPLATE.test(text(props.peek!.to)[index]!) }))
  }
  const source = text(props.to)
  return (props.to?.lines ?? []).map((line, index) => {
    const at = plan.value.at.get(index)
    const dim = BOILERPLATE.test(source[index]!)
    if (!at || done.value) {
      return { ...line, caret: false, lit: !!at && !dim && !!source[index]!.trim(), dim }
    }
    const count = Math.max(0, Math.floor((props.t - at[0]) / PER_CHAR))
    // A line is lit once it starts, and only if it has something on it
    return { ...line, parts: count >= at[1] ? line.parts : cutParts(line.parts, count), caret: props.t >= at[0] && count < at[1], lit: props.t >= at[0] && !dim && !!source[index]!.trim(), dim }
  })
})
// Each line with its number; folded, the namespace and imports are one row numbered by their first line
const fold = computed(() => codeFold((peeking.value ? props.peek!.to : props.to)?.text))
const shownRows = computed(() => lines.value.flatMap((line, index) => {
  const at = fold.value
  const first = !!at && index === at.start
  if (!at || open.value || index < at.start || index > at.end) {
    return [{ line, n: index + 1, first, folded: false }]
  }
  return first ? [{ line, n: index + 1, first, folded: true }] : []
}))
</script>

<template>
  <div class="ds-editor cb">
    <div class="ds-tabbar">
      <div
        v-if="peek"
        class="ds-tablist"
        role="tablist"
        aria-label="Open files"
        @keydown="arrow"
      >
        <button
          v-for="tab in ([{ id: 'main', path }, { id: 'peek', path: peek.path }] as const)"
          :id="`${uid}-${tab.id}`"
          ref="tabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="ds-tab"
          :class="{ 'ds-on': (tab.id === 'peek') === peeking }"
          :aria-selected="(tab.id === 'peek') === peeking"
          :aria-controls="`${uid}-panel`"
          :tabindex="(tab.id === 'peek') === peeking ? 0 : -1"
          @click="choose(tab.id)"
        >
          <NightFileIcon :file="tab.path" />
          {{ file(tab.path) }}
        </button>
      </div>
      <span
        v-else
        class="ds-tab ds-on"
      >
        <NightFileIcon :file="path" />
        {{ file(path) }}
      </span>
      <small>{{ peeking ? peek!.path : path }}</small>
    </div>
    <div class="ds-term-wrap">
      <pre
        :id="`${uid}-panel`"
        ref="pre"
        class="ds-scroll"
        :style="{ '--lh': `${lineHeight}px` }"
        tabindex="0"
        :role="peek ? 'tabpanel' : 'region'"
        :aria-labelledby="peek ? `${uid}-${peeking ? 'peek' : 'main'}` : undefined"
        :aria-label="peek ? undefined : path"
        @wheel.passive="readerScrolled"
        @touchmove.passive="readerScrolled"
        @keydown="readerScrolled"
      ><code><span
        v-for="row in shownRows"
        :key="row.n"
        :data-n="row.n"
        :class="{ 'ds-lit': row.line.lit && !row.folded, 'ds-dim': row.line.dim, 'ds-folded': row.folded }"
        :style="{ '--i': row.folded ? 0 : row.line.indent }"
      ><NightFold
        v-if="row.first"
        :open="open"
        :label="fold!.label"
        @toggle="open = !open"
      /><template
        v-for="(part, n) in row.folded ? [] : row.line.parts"
        :key="n"
      ><i
        v-if="part[1] !== undefined"
        :class="`c${part[1]}`"
      >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template><b
        v-if="row.line.caret && !row.folded"
        class="ds-caret"
      /></span></code></pre>
      <button
        v-if="!following"
        type="button"
        class="ds-latest"
        @click="latest"
      >
        ↓ Latest
      </button>
    </div>
  </div>
</template>
