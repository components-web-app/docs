<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * A file in an editor. The lines `to` adds to `from` are laid out empty from the start and typed in, a
 * block at a time (the script first when `scriptFirst`; every line of a `fresh` file), so nothing below them moves. When a block is
 * out of view, the file scrolls to it once before it's typed, then holds still. `lit` lights lines
 * that contain it, and `top` is the first line shown when nothing is typed. Once typed, `hold` keeps
 * the first line containing it in view (in a smaller window). `end` says when the typing finishes.
 */
const props = defineProps<{
  to?: CodeSample
  from?: CodeSample
  path: string
  t: number
  start?: number
  scriptFirst?: boolean
  lit?: string
  top?: number
  fresh?: boolean
  hold?: string
}>()
const emit = defineEmits<{ end: [ms: number] }>()

const PER_CHAR = 15
// Boilerplate appears a line at a time; the lines that matter are followed by a pause
const INSTANT = /^\s*(<\/|import |[})\]]|<script|\/>|$)/
const KEY = /defineCwaConfig|useCwaComponent|InlineEdit|allowed-components|Column|ticket/
const SCROLL = 150
const text = (sample?: CodeSample) => sample?.text.split('\n') ?? []

// How many lines fit, measured
const pre = useTemplateRef<HTMLElement>('pre')
const rows = ref(18)
// The plan keeps the rows it was made for, so a smaller window later doesn't retime it
const planRows = ref(18)
function measure() {
  if (!pre.value) {
    return
  }
  const style = getComputedStyle(pre.value)
  rows.value = Math.max(3, Math.floor((pre.value.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / parseFloat(style.lineHeight)))
}
let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  planRows.value = rows.value
  emit('end', plan.value.end)
  observer = new ResizeObserver(measure)
  observer.observe(pre.value!)
})
onBeforeUnmount(() => observer?.disconnect())

const plan = computed(() => {
  const after = text(props.to)
  const added = props.fresh ? new Set(Array.from(after.keys()).filter(index => after[index]!.trim())) : props.from ? addedLines(text(props.from), after) : new Set<number>()
  const script = after.findIndex(line => line.startsWith('<script'))
  const order = [...added].sort((a, b) => {
    const key = (n: number) => props.scriptFirst && script >= 0 && n < script ? n + 10000 : n
    return key(a) - key(b)
  })
  // Blocks of lines typed one after another, each with where the file is scrolled to
  const blocks: number[][] = []
  for (const index of order) {
    const block = blocks.at(-1)
    if (block && index - block.at(-1)! >= 1 && index - block.at(-1)! <= 3) {
      block.push(index)
    } else {
      blocks.push([index])
    }
  }
  const at = new Map<number, [start: number, length: number]>()
  const shifts: [time: number, shift: number][] = []
  const rows = planRows.value
  let shift = Math.max(0, Math.min(props.top ?? 0, after.length - rows))
  let time = props.start ?? 600
  for (const block of blocks) {
    const first = block[0]!
    const last = block.at(-1)!
    if (first < shift || last >= shift + rows) {
      shift = Math.max(0, Math.min(first - 2, after.length - rows))
      shifts.push([time, shift])
      time += SCROLL
    }
    for (const index of block) {
      const line = after[index]!
      const instant = INSTANT.test(line)
      const length = instant ? 1 : Math.max(1, line.trim().length)
      at.set(index, [time, length])
      time += (instant ? 40 : length * PER_CHAR + 60) + (KEY.test(line) ? 450 : 0)
    }
    time += 150
  }
  return { at, shifts, first: Math.max(0, Math.min(props.top ?? 0, after.length - rows)), end: time }
})

const shift = computed(() => {
  if (props.hold) {
    const after = text(props.to)
    const index = after.findIndex(line => line.includes(props.hold!))
    return Math.max(0, Math.min(index - Math.floor((rows.value - 1) / 2), after.length - rows.value))
  }
  let current = plan.value.first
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
  const height = parseFloat(getComputedStyle(pre.value).lineHeight)
  pre.value.scrollTo({ top: shift.value * height, behavior: smooth ? 'smooth' : 'instant' })
}
function readerScrolled() {
  following.value = false
}
function latest() {
  following.value = true
  go(true)
}
watch(shift, () => go(true))
watch(() => props.hold, () => nextTick(() => go(true)))
onMounted(() => go(false))

const lines = computed(() => (props.to?.lines ?? []).map((line, index) => {
  const at = plan.value.at.get(index)
  const lit = !!props.lit && text(props.to)[index]!.includes(props.lit)
  // Once it's small, only the line that matters stays lit
  if (!at || props.hold) {
    return { ...line, caret: false, lit }
  }
  const count = Math.max(0, Math.floor((props.t - at[0]) / PER_CHAR))
  return { ...line, parts: count >= at[1] ? line.parts : cutParts(line.parts, count), caret: props.t >= at[0] && count < at[1], lit: props.t >= at[0] }
}))
</script>

<template>
  <div class="ds-editor cb">
    <div class="ds-tabbar">
      <span class="ds-tab">
        <NightFileIcon :file="path" />
        {{ path.split('/').pop() }}
      </span>
      <small>{{ path }}</small>
    </div>
    <div class="ds-term-wrap">
      <pre
        ref="pre"
        class="ds-scroll"
        tabindex="0"
        role="region"
        :aria-label="path"
        @wheel.passive="readerScrolled"
        @touchmove.passive="readerScrolled"
        @keydown="readerScrolled"
      ><code><span
        v-for="(line, index) in lines"
        :key="index"
        :class="{ 'ds-lit': line.lit }"
        :style="{ '--i': line.indent }"
      ><template
        v-for="(part, n) in line.parts"
        :key="n"
      ><i
        v-if="part[1] !== undefined"
        :class="`c${part[1]}`"
      >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template><b
        v-if="line.caret"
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
