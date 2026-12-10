<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * A file in an editor, focused on what the step writes: the lines `to` adds to `from`, lit, with one
 * dim line of context either side; every other run of lines folds into one row ("12 lines"), which
 * the reader can open. The added lines are typed in, top to bottom, each appearing as its typing
 * starts; boilerplate appears at once and stays dim. `end` says when it's all done (the story scrolls
 * `t` through it), and `fit` how tall the window needs to be for the focused file.
 */
const props = defineProps<{
  to?: CodeSample
  from?: CodeSample
  path: string
  t: number
  start?: number
}>()
const emit = defineEmits<{ end: [ms: number], fit: [px: number], touch: [] }>()

const PER_CHAR = 15
// Closing lines appear at once too; the lines that matter are followed by a pause
const INSTANT = /^\s*(<\/|[})\]]|\/>|$)/
const KEY = /defineCwaConfig|useCwaComponent|InlineEdit|Column|styles:/
const SCROLL = 150
const text = (sample?: CodeSample) => sample?.text.split('\n') ?? []

// The lines the step writes
const added = computed(() => props.from ? addedLines(text(props.from), text(props.to)) : new Set<number>())

// Folds the reader has opened, by their first line
const opened = ref<number[]>([])
type Fold = { start: number, end: number, label: string }
type Row = { index: number, opener?: Fold } | { fold: Fold }
/** The rows a file shows: `lit` lines, a line of context either side (two, past a blank), runs of two or more lines folded */
function focusRows(lines: string[], lit: Set<number>, open: number[]): Row[] {
  if (!lit.size) {
    return lines.map((_, index) => ({ index }))
  }
  const keep = new Set(lit)
  const near = (index: number, step: number) => {
    const next = index + step
    if (next >= 0 && next < lines.length && !lit.has(next)) {
      keep.add(next)
      if (!lines[next]!.trim() && next + step >= 0 && next + step < lines.length) {
        keep.add(next + step)
      }
    }
  }
  for (const index of lit) {
    near(index, -1)
    near(index, 1)
  }
  const rows: Row[] = []
  let index = 0
  while (index < lines.length) {
    if (keep.has(index)) {
      rows.push({ index: index++ })
      continue
    }
    let end = index
    while (end + 1 < lines.length && !keep.has(end + 1)) {
      end++
    }
    const count = end - index + 1
    const label = foldLabel(lines.slice(index, end + 1), count)
    const fold = { start: index, end, label }
    if (count < 2 || open.includes(index)) {
      for (let at = index; at <= end; at++) {
        rows.push(at === index && count > 1 ? { index: at, opener: fold } : { index: at })
      }
    } else {
      rows.push({ fold })
    }
    index = end + 1
  }
  return rows
}
/** What a fold holds: its imports, then how many other lines, as "2 imports and 3 more lines" */
function foldLabel(lines: string[], count: number) {
  const imports = lines.filter(line => /^(import |use [A-Z\\])/.test(line)).length
  const rest = lines.filter(line => line.trim() && !/^(import |use [A-Z\\]|namespace )/.test(line)).length
  if (!imports) {
    return `${count} lines`
  }
  const named = `${imports} ${imports === 1 ? 'import' : 'imports'}`
  return rest ? `${named} and ${rest} more ${rest === 1 ? 'line' : 'lines'}` : named
}
function toggle(fold: Fold) {
  opened.value = opened.value.includes(fold.start) ? opened.value.filter(at => at !== fold.start) : [...opened.value, fold.start]
  emit('touch')
}
/** What a file shows, as text: for measuring */
function shown() {
  const lines = text(props.to)
  return focusRows(lines, added.value, opened.value).map(row => 'fold' in row ? row.fold.label : lines[row.index]!)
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
  const count = rowsOf(shown())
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
// The window is as tall as the focused file
const chrome = ref(0)
function fit() {
  const count = rowsOf(shown())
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
  const order = [...added.value].sort((a, b) => a - b)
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
  // Where each line sits in the focused file, folds closed; the file scrolls by these rows
  const rowsShown = focusRows(after, added.value, [])
  const place = new Map<number, number>()
  rowsShown.forEach((row, n) => place.set('fold' in row ? row.fold.start : row.index, n))
  const lineAt = (n: number) => {
    const row = rowsShown[Math.max(0, n)]
    return row ? ('fold' in row ? row.fold.start : row.index) : 0
  }
  const at = new Map<number, [start: number, length: number]>()
  const shifts: [time: number, shift: number][] = []
  let shift = 0
  let time = props.start ?? 500
  for (const block of blocks) {
    const first = place.get(block[0]!) ?? 0
    const last = place.get(block.at(-1)!) ?? 0
    if (first < shift || last >= shift + rows.value) {
      shift = Math.max(0, Math.min(first - 2, rowsShown.length - rows.value))
      shifts.push([time, lineAt(shift)])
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
  // The first line of the rows to show: a line's own row, or its fold's
  const line = pre.value.querySelector<HTMLElement>(`code > span[data-n="${shift.value + 1}"]`)
  const top = !line ? 0 : line.offsetTop - parseFloat(getComputedStyle(pre.value).paddingTop)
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
watch(shift, () => go(true))
// The story maps its scroll onto this, so it hears again whenever the plan changes (a remeasure)
watch(() => plan.value.end, end => emit('end', end), { immediate: true })
watch(opened, () => nextTick(measure))
onMounted(() => go(false))

const lines = computed(() => {
  const source = text(props.to)
  return (props.to?.lines ?? []).map((line, index) => {
    const at = plan.value.at.get(index)
    // Context and boilerplate stay dim; the lines the step writes are lit once they start
    const dim = !at || BOILERPLATE.test(source[index]!)
    const filled = !!source[index]!.trim()
    if (!at) {
      return { ...line, caret: false, hidden: false, lit: !!at && !dim && filled, dim }
    }
    const count = Math.max(0, Math.floor((props.t - at[0]) / PER_CHAR))
    // A line shows once its typing starts, and is lit only if it has something on it
    return { ...line, parts: count >= at[1] ? line.parts : cutParts(line.parts, count), caret: props.t >= at[0] && count < at[1], hidden: props.t < at[0], lit: props.t >= at[0] && !dim && filled, dim }
  })
})
const shownRows = computed(() => {
  return focusRows(text(props.to), added.value, opened.value).flatMap((row) => {
    if ('fold' in row) {
      return [{ key: `f${row.fold.start}`, n: row.fold.start + 1, fold: row.fold, opener: undefined, line: undefined }]
    }
    const line = lines.value[row.index]
    return !line || line.hidden ? [] : [{ key: `l${row.index}`, n: row.index + 1, fold: undefined, opener: row.opener, line }]
  })
})
</script>

<template>
  <div class="ds-editor cb">
    <div class="ds-tabbar">
      <span class="ds-tab ds-on">
        <NightFileIcon :file="path" />
        {{ file(path) }}
      </span>
      <small>{{ path }}</small>
    </div>
    <div class="ds-term-wrap">
      <pre
        ref="pre"
        class="ds-scroll"
        :style="{ '--lh': `${lineHeight}px` }"
        tabindex="0"
        role="region"
        :aria-label="path"
        @wheel.passive="readerScrolled"
        @touchmove.passive="readerScrolled"
        @keydown="readerScrolled"
      ><code><span
        v-for="row in shownRows"
        :key="row.key"
        :data-n="row.n"
        :class="{ 'ds-lit': row.line?.lit, 'ds-dim': row.line?.dim, 'ds-folded': !!row.fold }"
        :style="{ '--i': row.line ? row.line.indent : 0 }"
      ><NightFold
        v-if="row.fold || row.opener"
        :open="!row.fold"
        :label="(row.fold ?? row.opener)!.label"
        @toggle="toggle((row.fold ?? row.opener)!)"
      /><template
        v-for="(part, n) in row.line?.parts ?? []"
        :key="n"
      ><i
        v-if="part[1] !== undefined"
        :class="`c${part[1]}`"
      >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template><b
        v-if="row.line?.caret"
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
