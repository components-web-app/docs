<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * The developers page's story: text steps scroll past a screen that stays put (on phones, pinned at
 * the top with the steps passing under it). Each step plays on the screen once it's reached; with
 * reduced motion it's shown finished.
 */
type Step = { title: string, text: string, after?: string }
type Labels = { visitor: string, editor: string, address: string, screen: string, back: string, front: string, code: string, result: string, lines: string, line: string, total: string }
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
const face = computed<Face>(() => chosen.value ?? (!reduced.value && t.value >= codeEnd.value + HOLD ? 'result' : 'code'))
function pick(next: Face) {
  if (next === 'result' && pickedAt.value === undefined && t.value < flipAt.value) {
    pickedAt.value = t.value
  }
  chosen.value = next
}
/*
 * Lines left to write: the code steps' new lines, counted from the same files the editor types. In the
 * gap after each step, "N lines left" with an aside on that step. It fades in as it comes
 * into view, the number rolling down from the previous gap's. With reduced motion it's just shown.
 */
const written = computed(() => storyLines(props.samples))
const total = computed(() => Object.values(written.value).reduce((sum, count) => sum + count, 0))
// Gap k follows step k - 1: what was left before that step, what's left after it, and what it wrote
const gaps = computed(() => {
  let remaining = total.value
  // One more after the last step, before the page moves on
  return [...SCREENS, 'end'].map((_, index) => {
    const from = remaining
    const wrote = index ? written.value[SCREENS[index - 1]!] ?? 0 : 0
    remaining -= wrote
    return { from, to: remaining, wrote }
  })
})
const aside = (index: number) => {
  const gap = gaps.value[index]!
  return (props.steps[index - 1]?.after ?? '').replace('{n}', String(gap.wrote))
}
// Each gap once it's come into view: the number shown, rolling from `from` to `to`
const seen = ref<number[]>([])
const value = ref<number[]>([])
let rolling = 0
function roll(index: number) {
  const { from, to } = gaps.value[index]!
  seen.value = [...seen.value, index]
  if (reduced.value || from === to) {
    value.value[index] = to
    return
  }
  const begin = performance.now()
  const step = (now: number) => {
    const done = Math.min(1, (now - begin - 250) / 600)
    value.value[index] = Math.round(from - (from - to) * Math.max(0, done) ** 0.6)
    rolling = done < 1 ? requestAnimationFrame(step) : 0
  }
  rolling = requestAnimationFrame(step)
}
let gapObserver: IntersectionObserver | undefined

const result = computed(() => ({ php: 'json', vue: 'inline', add: 'add', style: 'style', publish: 'publish' } as const)[screen.value as 'php'])
const resultT = computed(() => screen.value === 'publish' ? t.value : t.value - flipAt.value - MORPH)
const showResult = computed(() => screen.value === 'publish' || (!!result.value && face.value === 'result'))

// The window fits its file, up to the screen's height; the site uses the same window
const fit = ref<number>()
const fitStyle = computed(() => fit.value && screen.value !== 'gen' ? { '--fit': `${fit.value}px` } : undefined)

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
  if (reduced.value || back || played.has(index)) {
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
  gapObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const index = Number((entry.target as HTMLElement).dataset.gap)
      if (entry.isIntersecting && !seen.value.includes(index)) {
        roll(index)
      }
    }
  }, { rootMargin: '0px 0px -15% 0px' })
  for (const gap of list.value?.querySelectorAll('[data-gap]') ?? []) {
    gapObserver.observe(gap)
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  cancelAnimationFrame(rolling)
  gapObserver?.disconnect()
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
                    <div class="ds-pane">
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
        <p
          v-if="index"
          class="ds-gap"
          :class="{ 'ds-in': seen.includes(index) }"
          :data-gap="index"
          aria-hidden="true"
        >
          <span><b>{{ value[index] ?? gaps[index]!.from }}</b> {{ (value[index] ?? gaps[index]!.from) === 1 ? labels.line : labels.lines }}</span>
          <small>{{ aside(index) }}</small>
        </p>
        <b class="ds-num">{{ index + 1 }}</b>
        <h3>{{ step.title }}</h3>
        <NightHtml
          as="p"
          :html="step.text"
        />
        <p
          v-if="index === steps.length - 1"
          class="ds-gap ds-gap-end"
          :class="{ 'ds-in': seen.includes(index + 1) }"
          :data-gap="index + 1"
          aria-hidden="true"
        >
          <span><b>{{ value[index + 1] ?? gaps[index + 1]!.from }}</b> {{ (value[index + 1] ?? gaps[index + 1]!.from) === 1 ? labels.line : labels.lines }}</span>
          <small>{{ aside(index + 1) }}</small>
        </p>
      </li>
    </ol>
    <p class="sr-only">
      {{ labels.total.replace('{n}', String(total)) }}
    </p>
  </div>
</template>
