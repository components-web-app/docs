<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/**
 * The Sign's two files beside the page it's on. A line lights up and the part of the page it makes
 * is outlined; an edit on the page shows the value it saves beside the line. It loops slowly, and
 * stops on the first step with reduced motion.
 */
const props = defineProps<{ samples: Record<string, CodeSample> }>()
const FILES = [
  { id: 'php', name: 'Sign.php', sample: 'Sign.short.php', path: 'api/src/Entity/Component/Sign.php' },
  { id: 'vue', name: 'Sign.vue', sample: 'Sign.hero.vue', path: 'app/app/cwa/components/Sign/Sign.vue' }
] as const
const FIRST = 'Cheese, cut to order'
const NEXT = 'Christmas cheese'
type Style = 'default' | 'ticket' | 'label'
interface Step { file: 'php' | 'vue', line: string, outline: 'title' | 'sign', style: Style, say: string, typing?: boolean, value?: 'title' | 'style' }
const STEPS: Step[] = [
  { file: 'php', line: '$title', outline: 'title', style: 'default', value: 'title', say: 'The title is a property of the Sign.' },
  { file: 'php', line: '$title', outline: 'title', style: 'default', value: 'title', typing: true, say: 'An editor types on the page, and the title is saved.' },
  { file: 'vue', line: '{{ resource?.data?.title }}', outline: 'title', style: 'default', say: 'Your template shows it. Editors get an inline editor in its place.' },
  { file: 'vue', line: 'ticket:', outline: 'sign', style: 'ticket', value: 'style', say: 'They pick one of your styles…' },
  { file: 'vue', line: 'label:', outline: 'sign', style: 'label', value: 'style', say: '…and the sign gets its classes.' }
]

const at = ref(0)
const title = ref(FIRST)
const running = ref(false)
const step = computed(() => STEPS[at.value]!)
const tab = ref<'php' | 'vue'>('php')
const lit = (file: typeof FILES[number], index: number) => {
  const text = props.samples[file.sample]?.lines[index]?.parts.map(part => part[0]).join('') ?? ''
  return file.id === step.value.file && text.includes(step.value.line)
}
const chip = computed(() => step.value.value === 'title' ? `'${title.value}'` : step.value.value === 'style' ? 'chosen' : '')
const state = computed(() => running.value ? 'pause' : 'play')

let timer: ReturnType<typeof setTimeout> | undefined
function show(index: number) {
  at.value = index
  tab.value = step.value.file
  if (index === 0) {
    title.value = FIRST
  }
  if (step.value.typing) {
    title.value = ''
  }
}
function tick() {
  if (step.value.typing && title.value !== NEXT) {
    title.value = NEXT.slice(0, title.value.length + 1)
    timer = setTimeout(tick, 90)
    return
  }
  show((at.value + 1) % STEPS.length)
  timer = setTimeout(tick, step.value.typing ? 900 : 3200)
}
function start() {
  running.value = true
  timer = setTimeout(tick, 3200)
}
function stop() {
  running.value = false
  clearTimeout(timer)
}
function toggle() {
  if (running.value) {
    stop()
  } else {
    start()
  }
}
function pick(id: 'php' | 'vue') {
  stop()
  show(STEPS.findIndex(item => item.file === id))
}

onMounted(() => {
  if (!prefersStill()) {
    start()
  }
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="live">
    <div class="code-side">
      <p class="side">
        Your code
      </p>
      <div
        class="seg small-seg"
        role="tablist"
        aria-label="The Sign’s files"
      >
        <button
          v-for="file in FILES"
          :id="`live-tab-${file.id}`"
          :key="file.id"
          type="button"
          role="tab"
          :aria-selected="tab === file.id"
          :aria-controls="`live-${file.id}`"
          :tabindex="tab === file.id ? 0 : -1"
          @click="pick(file.id)"
          @keydown.right.left.prevent="pick(file.id === 'php' ? 'vue' : 'php')"
        >
          {{ file.name }}
        </button>
      </div>
      <div
        v-for="file in FILES"
        v-show="tab === file.id"
        :id="`live-${file.id}`"
        :key="file.id"
        role="tabpanel"
        :aria-labelledby="`live-tab-${file.id}`"
        class="cb picked"
      >
        <pre
          tabindex="0"
          :aria-label="file.path"
        ><code><span
          v-for="(line, index) in samples[file.sample]?.lines"
          :key="index"
          :class="{ shown: lit(file, index) }"
          :style="{ '--i': line.indent }"
        ><template
          v-for="(part, n) in line.parts"
          :key="n"
        ><i
          v-if="part[1] !== undefined"
          :class="`c${part[1]}`"
        >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template><b
          v-if="lit(file, index) && chip"
          class="chip"
          aria-hidden="true"
        >{{ chip }}</b></span></code></pre>
      </div>
    </div>
    <div class="page-side">
      <p class="side">
        The live page
      </p>
      <div
        class="shop"
        role="img"
        :aria-label="`The cheese shop’s page, with a sign that says ${title || NEXT}, in the ${step.style === 'default' ? 'plain' : step.style === 'ticket' ? 'Price ticket' : 'Cheese label'} style`"
      >
        <div class="shop-bar">
          <b>The Cheese Shop</b>
          <span>Home · Cheeses · Order · Blog</span>
        </div>
        <div class="shop-body">
          <div
            class="sign"
            :class="[`s-${step.style}`, { out: step.outline === 'sign' }]"
          >
            <h3 :class="{ out: step.outline === 'title', typing: step.typing }">
              {{ title }}
            </h3>
            <p>Taste it before you buy it.</p>
          </div>
        </div>
      </div>
      <p class="step-say">
        {{ step.say }}
      </p>
    </div>
    <HomePlayButton
      class="pp"
      :state="state"
      name="the code and the page"
      @click="toggle"
    />
  </div>
</template>
