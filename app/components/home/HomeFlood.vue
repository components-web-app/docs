<script setup lang="ts">
/*
 * A client's brief for the cheese shop, worked through once when it scrolls into view: each line
 * comes in at the bottom and is ticked, slowly at first, then quicker, while the list moves up and
 * the counter runs up to every feature CWA has. The developer's two lines come in last, the same
 * way but unticked, and a line draws across above them. Then the list scrolls, so every line can
 * be read. The lines are the `brief` lines in
 * content/features.yml, so the Features page and this list stay one list. Without JavaScript,
 * or with less motion, it's finished from the start.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const props = defineProps<{ flood: any, brief: { total: number, lines: { text: string, dev?: string }[] } }>()

// Rows the card shows
const ROWS = 7
const total = computed(() => props.brief.total)
const lines = computed(() => props.brief.lines)
// The client's lines, then the developer's
const items = computed(() => [
  ...lines.value.map(line => ({ ...line, yours: false })),
  ...(props.flood.yours as string[]).map(text => ({ text, dev: undefined, yours: true }))
])
const words = (text: string) => text.replaceAll('{N}', String(total.value))

// When each line starts (ms) and how long it takes to write: half a second each for the first
// two, then quicker line by line; the developer's two at the first lines' pace
const plan = computed(() => {
  let at = 150
  return items.value.map((item, i) => {
    const gap = i < 2 || item.yours ? 500 : Math.max(110, 500 * Math.pow(0.82, i - 1))
    const line = { at, write: Math.round(Math.min(560, gap * 0.55)) }
    at += gap
    return line
  })
})
const end = computed(() => (plan.value.at(-1)?.at ?? 0) + 1000)

// Finished until JavaScript says otherwise
const elapsed = ref(Number.POSITIVE_INFINITY)
const shown = computed(() => plan.value.filter(line => line.at <= elapsed.value).length)
const done = computed(() => plan.value.filter((line, i) => !items.value[i]!.yours && line.at + line.write <= elapsed.value).length)
// The line above the developer's part draws once both are in
const split = computed(() => shown.value === items.value.length)
const ended = computed(() => elapsed.value >= end.value)
const count = computed(() => ended.value ? total.value : Math.round(total.value * done.value / Math.max(1, lines.value.length)))
// The newest line sits on the bottom row
const shift = computed(() => ROWS - shown.value)

const section = useTemplateRef('section')
const scroller = useTemplateRef('scroller')
// Once it's finished, the list scrolls, starting at the end; while it plays, it doesn't scroll
watch(ended, async (now) => {
  await nextTick()
  scroller.value?.scrollTo({ top: now ? scroller.value.scrollHeight : 0, behavior: 'instant' })
  // The dotted line round it measures again
  if (now) dispatchEvent(new Event('cwa:relayout'))
}, { flush: 'post' })
const calm = ref(false)
const quick = ref(false)
const state = ref<'play' | 'pause' | 'replay'>('play')
const clean: (() => void)[] = []
let frame = 0
let last = 0

function tick(now: number) {
  elapsed.value += now - last
  last = now
  if (ended.value) {
    state.value = 'replay'
    return
  }
  frame = requestAnimationFrame(tick)
}
async function start() {
  if (state.value === 'replay') {
    // Back to an empty list at once, then again
    quick.value = true
    elapsed.value = 0
    await nextTick()
    void section.value?.offsetWidth
    quick.value = false
  }
  state.value = 'pause'
  last = performance.now()
  frame = requestAnimationFrame(tick)
}
function toggle() {
  if (state.value !== 'pause') {
    return start()
  }
  cancelAnimationFrame(frame)
  state.value = 'play'
}

onMounted(() => {
  scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'instant' })
  calm.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (calm.value || !section.value) {
    return
  }
  quick.value = true
  elapsed.value = 0
  requestAnimationFrame(() => quick.value = false)
  clean.push(onceNear(section.value, () => state.value === 'play' && elapsed.value === 0 && start(), { threshold: 0.5 }))
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clean.forEach(stop => stop())
})
</script>

<template>
  <section
    ref="section"
    class="flood"
  >
    <NightHtml
      as="h2"
      :html="words(flood.title)"
    />
    <div
      class="brief"
      :class="{ quick, ended, split, moving: shift < 0 }"
      :style="{ '--shift': shift }"
    >
      <div
        class="brief-head"
        aria-hidden="true"
      >
        <span>{{ flood.brief }}</span>
        <span class="count">{{ count }}</span>
      </div>
      <div
        ref="scroller"
        class="brief-lines"
        role="region"
        :aria-label="flood.brief"
        :tabindex="ended ? 0 : undefined"
      >
        <ol>
          <li
            v-for="(line, i) in items"
            :key="line.text"
            :class="{ on: i < shown, done: i < done, yours: line.yours }"
            :style="{ '--w': `${plan[i]!.write}ms` }"
          >
            <i aria-hidden="true" /><span>{{ line.text }}<small v-if="line.dev"> ({{ line.dev }})</small></span><b v-if="line.yours">{{ flood.yoursLabel }}</b>
          </li>
        </ol>
      </div>
    </div>
    <div class="brief-after">
      <NightLinks :links="flood.links" />
      <HomePlayButton
        v-if="!calm"
        :state="state"
        name="the client brief"
        @click="toggle"
      />
    </div>
  </section>
</template>
