<script setup lang="ts">
/*
 * A client's brief for the cheese shop, worked through once when it scrolls into view: each line
 * is written in, ticked and struck through, slowly at first, then quicker, while the counter runs
 * up to every feature CWA has. Two lines stay at the end, the developer's part. The lines are the
 * `brief` lines in content/features.yml, so the Features page and this list stay one list.
 * Screen readers get the lines as a plain list; without JavaScript, or with less motion, it's
 * finished from the start.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const props = defineProps<{ flood: any, brief: { total: number, lines: string[] } }>()

const ROWS = 5
const total = computed(() => props.brief.total)
const lines = computed(() => props.brief.lines)
const words = (text: string) => text.replaceAll('{N}', String(total.value))

// When each line starts (ms) and how long it takes to write: slow for the first four, then quicker
const plan = computed(() => {
  let at = 400
  return lines.value.map((_, i) => {
    const gap = i < 4 ? 1000 : Math.max(110, 1000 * Math.pow(0.78, i - 3))
    const line = { at, write: Math.round(Math.min(560, gap * 0.55)) }
    at += gap
    return line
  })
})
const end = computed(() => (plan.value.at(-1)?.at ?? 0) + 900)

// Finished until JavaScript says otherwise
const elapsed = ref(Number.POSITIVE_INFINITY)
const shown = computed(() => plan.value.filter(line => line.at <= elapsed.value).length)
const done = computed(() => plan.value.filter(line => line.at + line.write <= elapsed.value).length)
const ended = computed(() => elapsed.value >= end.value)
const count = computed(() => ended.value ? total.value : Math.round(total.value * done.value / Math.max(1, lines.value.length)))
const shift = computed(() => Math.max(0, shown.value - ROWS))

const section = useTemplateRef('section')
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
      :class="{ quick, ended, moving: shift > 0 }"
      :style="{ '--shift': shift }"
    >
      <div
        class="brief-head"
        aria-hidden="true"
      >
        <span>{{ flood.brief }}</span>
        <span class="count">{{ count }}</span>
      </div>
      <h3 class="sr-only">
        {{ flood.brief }}
      </h3>
      <ul class="sr-only">
        <li
          v-for="line in lines"
          :key="line"
        >
          {{ line }}: done
        </li>
        <li
          v-for="line in flood.yours"
          :key="line"
        >
          {{ line }}: {{ flood.yoursLabel }}
        </li>
      </ul>
      <div
        class="brief-lines"
        aria-hidden="true"
      >
        <ol>
          <li
            v-for="(line, i) in lines"
            :key="line"
            :class="{ on: i < shown, done: i < done }"
            :style="{ '--w': `${plan[i]!.write}ms` }"
          >
            <i /><span>{{ line }}</span>
          </li>
        </ol>
      </div>
      <ul
        class="yours"
        aria-hidden="true"
      >
        <li
          v-for="line in flood.yours"
          :key="line"
        >
          <i /><span>{{ line }}</span><small>{{ flood.yoursLabel }}</small>
        </li>
      </ul>
      <p class="brief-end">
        {{ words(flood.end) }} <NuxtLink to="/features">
          {{ flood.more }}
        </NuxtLink>
      </p>
    </div>
    <HomePlayButton
      v-if="!calm"
      :state="state"
      name="the client brief"
      @click="toggle"
    />
  </section>
</template>
