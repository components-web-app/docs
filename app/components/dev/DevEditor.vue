<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * A file in an editor. The lines `to` adds to `from` are laid out empty from the start and typed in, a
 * block at a time (the script first when `scriptFirst`), so nothing below them moves. When a block is
 * out of view, the file scrolls to it once before it's typed, then holds still. `lit` lights lines
 * that contain it, and `top` is the first line shown when nothing is typed.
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
}>()

const PER_CHAR = 38
const SCROLL = 700
const text = (sample?: CodeSample) => sample?.text.split('\n') ?? []

// How many lines fit, measured
const pre = useTemplateRef<HTMLElement>('pre')
const rows = ref(18)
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
  observer = new ResizeObserver(measure)
  observer.observe(pre.value!)
})
onBeforeUnmount(() => observer?.disconnect())

const plan = computed(() => {
  const after = text(props.to)
  const added = props.from ? addedLines(text(props.from), after) : new Set<number>()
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
  let shift = Math.max(0, Math.min(props.top ?? 0, after.length - rows.value))
  let time = props.start ?? 600
  for (const block of blocks) {
    const first = block[0]!
    const last = block.at(-1)!
    if (first < shift || last >= shift + rows.value) {
      shift = Math.max(0, Math.min(first - 2, after.length - rows.value))
      shifts.push([time, shift])
      time += SCROLL
    }
    for (const index of block) {
      const length = Math.max(1, after[index]!.trim().length)
      at.set(index, [time, length])
      time += length * PER_CHAR + 90
    }
    time += 250
  }
  return { at, shifts, first: Math.max(0, Math.min(props.top ?? 0, after.length - rows.value)), end: time }
})

const shift = computed(() => {
  let current = plan.value.first
  for (const [time, value] of plan.value.shifts) {
    if (props.t >= time) {
      current = value
    }
  }
  return current
})

const lines = computed(() => (props.to?.lines ?? []).map((line, index) => {
  const at = plan.value.at.get(index)
  const lit = !!props.lit && text(props.to)[index]!.includes(props.lit)
  if (!at) {
    return { ...line, caret: false, lit }
  }
  const count = Math.max(0, Math.floor((props.t - at[0]) / PER_CHAR))
  return { ...line, parts: count >= at[1] ? line.parts : cutParts(line.parts, count), caret: props.t >= at[0] && count < at[1], lit: true }
}))
</script>

<template>
  <div class="ds-editor cb">
    <div class="cap">
      <NightFileIcon :file="path" />
      <span class="cb-path">{{ path }}</span>
    </div>
    <pre
      ref="pre"
      aria-hidden="true"
    ><code :style="{ '--shift': shift }"><span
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
  </div>
</template>
