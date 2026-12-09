<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * The developers page's story: text steps scroll past a screen that stays put (on phones, pinned at
 * the top with the steps passing under it). Each step plays on the screen once it's reached; with
 * reduced motion it's shown finished.
 */
type Step = { title: string, text: string }
const props = defineProps<{ steps: Step[], samples: Record<string, CodeSample>, labels: { visitor: string, editor: string, address: string, screen: string, back: string, front: string } }>()

const SCREENS = ['term', 'tree', 'lit', 'gen', 'php', 'vue', 'add', 'style', 'publish'] as const
const active = ref(0)
const t = ref(0)
const reduced = ref(false)
const screen = computed(() => SCREENS[active.value] ?? 'term')
const sample = (name: string) => props.samples[name]

// What the tree beside the terminal and the files shows
const made = computed(() => {
  const page = ['add', 'style', 'publish'].includes(screen.value)
  if (screen.value !== 'gen') {
    return { vue: true, php: true, page }
  }
  const times = timeTerm(componentTerminal).times
  return { vue: t.value >= times[VUE_MADE]!, php: t.value >= times[PHP_MADE]!, page }
})
// The one file a step is about is lit (the generator makes two)
type File = 'vue' | 'php' | 'page'
const lit = computed<File[]>(() => ({ gen: ['vue', 'php'], php: ['php'], add: ['page'] } as Record<string, File[]>)[screen.value] ?? ['vue'])

// The file a step types, and once it's typed, the window shrinks into a corner over what it made
const MORPH = 600
const editor = computed(() => ({
  php: { from: sample('DevSign.gen.php'), to: sample('DevSign.php'), path: 'api/src/Entity/Component/Sign.php', lit: undefined },
  vue: { from: sample('DevSign.gen.vue'), to: sample('DevSign.vue'), path: 'app/app/cwa/components/Sign/Sign.vue', lit: 'LazyCwaUiInlineEdit' },
  add: { to: sample('DevShopPage.vue'), path: 'app/app/cwa/pages/ShopPage.vue', fresh: true, lit: 'allowed-components' },
  style: { from: sample('DevSign.styles.gen.ts'), to: sample('DevSign.styles.ts'), path: 'app/app/cwa/components/Sign/Sign.vue', start: 300, top: 1, lit: 'Price ticket' }
} as Record<string, { from?: CodeSample, to?: CodeSample, path: string, scriptFirst?: boolean, fresh?: boolean, start?: number, top?: number, lit?: string }>)[screen.value])
const admin = computed(() => ({ vue: 'inline', add: 'add', style: 'style', publish: 'publish' } as const)[screen.value as 'vue'])
const codeEnd = ref(Number.POSITIVE_INFINITY)
watch(screen, () => codeEnd.value = Number.POSITIVE_INFINITY)
const pip = computed(() => ['vue', 'add', 'style'].includes(screen.value) && t.value >= codeEnd.value)

const list = useTemplateRef<HTMLElement>('list')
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
  const stage = list.value?.previousElementSibling as HTMLElement | null
  if (!stage) {
    return '-55% 0px -40% 0px'
  }
  const middle = parseFloat(getComputedStyle(stage).top) + stage.offsetHeight / 2
  return `${-Math.round(middle - 2)}px 0px ${-Math.round(innerHeight - middle - 2)}px 0px`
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
  }, { rootMargin: phone ? '-66% 0px -30% 0px' : line() })
  for (const step of list.value?.querySelectorAll('[data-step]') ?? []) {
    observer.observe(step)
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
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
        role="img"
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
            v-else-if="screen === 'tree' || screen === 'lit'"
            key="trees"
            class="ds-trees"
            :class="{ 'ds-lit': screen === 'lit' }"
          >
            <DevTree
              :rows="screen === 'lit' ? apiTreeOpen : apiTree"
              :head="{ label: labels.back, logos: ['symfony', 'api-platform'] }"
            />
            <DevTree
              :rows="screen === 'lit' ? appTreeOpen : appTree"
              :head="{ label: labels.front, logos: ['nuxt'] }"
            />
          </div>
          <div
            v-else
            key="work"
            class="ds-work"
          >
            <DevAdmin
              v-if="admin"
              class="ds-behind"
              :class="{ 'ds-shown': pip || screen === 'publish', 'ds-beside': pip }"
              :step="admin"
              :t="screen === 'publish' ? t : t - codeEnd - MORPH"
              :labels="labels"
            />
            <div
              class="ds-code"
              :class="{ 'ds-pip': pip, 'ds-gone': screen === 'publish' }"
            >
              <div :class="['ds-split', { 'ds-wide': screen === 'gen', 'ds-narrow': screen === 'vue' || screen === 'style' }]">
                <DevTree
                  class="ds-side"
                  :rows="sideTree"
                  :made="made"
                  :lit="lit"
                />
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
                  :hold="pip ? editor.lit : undefined"
                  @end="codeEnd = $event"
                />
              </div>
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
        <b class="ds-num">{{ index + 1 }}</b>
        <h3>{{ step.title }}</h3>
        <NightHtml
          as="p"
          :html="step.text"
        />
      </li>
    </ol>
  </div>
</template>
