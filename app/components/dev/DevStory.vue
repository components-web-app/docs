<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * The developers page's story: text steps scroll past a screen that stays put (on phones, pinned at
 * the top with the steps passing under it). Each step plays on the screen once it's reached; with
 * reduced motion it's shown finished.
 */
type Step = { title: string, text: string }
const props = defineProps<{ steps: Step[], samples: Record<string, CodeSample>, labels: { visitor: string, screen: string, back: string, front: string } }>()

const { baseURL } = useRuntimeConfig().app
const SCREENS = ['term', 'tree', 'lit', 'gen', 'php', 'vue', 'add', 'style', 'publish'] as const
const active = ref(0)
const t = ref(0)
const reduced = ref(false)
const screen = computed(() => SCREENS[active.value] ?? 'term')
const sample = (name: string) => props.samples[name]

// What the tree beside the terminal and the files shows
const made = computed(() => {
  if (screen.value !== 'gen') {
    return { vue: true, php: true }
  }
  const times = timeTerm(componentTerminal).times
  return { vue: t.value >= times[VUE_MADE]!, php: t.value >= times[PHP_MADE]! }
})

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
  }, { rootMargin: phone ? '-66% 0px -30% 0px' : '-55% 0px -40% 0px' })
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
      <div class="ds-logos">
        <Transition name="ds-fade">
          <img
            v-if="screen === 'term'"
            :src="`${baseURL}images/logos/logo-docker.svg`"
            alt="Docker"
          >
        </Transition>
      </div>
      <figure
        class="ds-screen"
        role="img"
        :aria-label="`${labels.screen}: ${steps[active]?.title}`"
      >
        <DevTerm
          v-if="screen === 'term'"
          :script="createTerminal"
          :t="t"
        />
        <div
          v-else-if="screen === 'tree' || screen === 'lit'"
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
          v-else-if="screen === 'gen' || screen === 'php' || screen === 'vue'"
          :class="['ds-split', { 'ds-wide': screen === 'gen' }]"
        >
          <DevTree
            class="ds-side"
            :rows="sideTree"
            :made="made"
            :lit="screen === 'gen' ? ['vue', 'php'] : screen === 'php' ? ['php'] : ['vue']"
          />
          <DevTerm
            v-if="screen === 'gen'"
            :script="componentTerminal"
            :t="t"
          />
          <DevEditor
            v-else-if="screen === 'php'"
            :from="sample('DevSign.gen.php')"
            :to="sample('DevSign.php')"
            path="api/src/Entity/Component/Sign.php"
            :t="t"
          />
          <DevEditor
            v-else
            :from="sample('DevSign.gen.vue')"
            :to="sample('DevSign.vue')"
            path="app/app/cwa/components/Sign/Sign.vue"
            :t="t"
            script-first
          />
        </div>
        <div
          v-else
          class="ds-live"
        >
          <DevEditor
            v-if="screen === 'add'"
            class="ds-strip"
            :to="sample('DevPage.vue')"
            path="app/app/cwa/pages/SimplePage.vue"
            :t="t"
            lit="allowed-components"
            :top="5"
          />
          <DevEditor
            v-else-if="screen === 'style'"
            class="ds-strip"
            :from="sample('DevSign.styles.gen.ts')"
            :to="sample('DevSign.styles.ts')"
            path="app/app/cwa/components/Sign/Sign.vue"
            :t="t"
            :start="300"
            :top="1"
          />
          <DevAdmin
            :step="screen"
            :t="t"
            :labels="labels"
          />
        </div>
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
