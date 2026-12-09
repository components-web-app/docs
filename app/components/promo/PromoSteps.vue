<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'
import type { StepFrame } from './PromoStepPicture.vue'

/**
 * Developers' hero: four steps in a quiet list, and beside them the picture of what each one makes.
 * The open step shows a line or two about it and the few lines of a real file behind it. A step stays
 * until the visitor picks another. When a step opens, its frames play through once (typing, a ring
 * drawn round something); with reduced motion it opens on its last frame. On phones the list becomes
 * "1 of 4" with previous and next buttons, over the picture.
 */
interface File { id: string, theme: string, path: string, sample: string }
interface Step { name: string, text: string, frames: StepFrame[] }
const props = defineProps<{
  files: File[]
  steps: Step[]
  source: string
  samples: Record<string, CodeSample>
}>()

const phone = usePhone()
const picked = ref(0)
const frameIndex = ref(0)
const step = computed(() => props.steps[picked.value]!)
const frame = computed(() => step.value.frames[frameIndex.value]!)
const file = computed(() => props.files.find(item => item.id === frame.value.file)!)
const label = computed(() => `${file.value.theme} theme · ${file.value.path}`)
const href = computed(() => `${props.source}${file.value.theme}/${file.value.path}`)

// Only the lines that matter, without the indent they share
const lines = computed(() => {
  const [from, to] = frame.value.lines
  const shown = (props.samples[file.value.sample]?.lines ?? []).slice(from - 1, to)
  const least = Math.min(...shown.map(line => line.indent))
  return shown.map(line => ({ ...line, indent: line.indent - least }))
})

// A step's frames play once when it opens
let timer: ReturnType<typeof setTimeout> | undefined
function play() {
  clearTimeout(timer)
  if (frameIndex.value < step.value.frames.length - 1) {
    timer = setTimeout(() => {
      frameIndex.value++
      play()
    }, frame.value.hold)
  }
}
function open(index: number) {
  clearTimeout(timer)
  picked.value = (index + props.steps.length) % props.steps.length
  frameIndex.value = prefersStill() ? step.value.frames.length - 1 : 0
  play()
}

// The arrow keys, Home and End move along the list
const items = useTemplateRef<HTMLButtonElement[]>('items')
function key(event: KeyboardEvent, index: number) {
  const count = props.steps.length
  const target = ({ ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: count - 1 } as Record<string, number>)[event.key]
  if (target === undefined) {
    return
  }
  event.preventDefault()
  open(target)
  items.value?.[picked.value]?.focus()
}

onMounted(() => {
  frameIndex.value = prefersStill() ? step.value.frames.length - 1 : 0
  play()
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="demo">
    <div
      v-if="phone"
      class="demo-bar"
    >
      <button
        type="button"
        aria-label="Previous step"
        @click="open(picked - 1)"
      >
        ‹
      </button>
      <p aria-live="polite">
        {{ picked + 1 }} of {{ steps.length }} · {{ step.name }}
      </p>
      <button
        type="button"
        aria-label="Next step"
        @click="open(picked + 1)"
      >
        ›
      </button>
    </div>

    <ol
      v-else
      class="demo-steps"
      aria-label="Steps"
    >
      <li
        v-for="(item, index) in steps"
        :key="item.name"
        :class="{ on: picked === index }"
      >
        <button
          ref="items"
          type="button"
          :aria-expanded="picked === index"
          :aria-controls="picked === index ? 'demo-detail' : undefined"
          @click="open(index)"
          @keydown="key($event, index)"
        >
          {{ item.name }}
        </button>
        <div
          v-if="picked === index"
          id="demo-detail"
          class="demo-detail"
        >
          <p>{{ step.text }}</p>
          <PromoStepCode
            :lines="lines"
            :label="label"
            :href="href"
          />
          <button
            v-if="index < steps.length - 1"
            type="button"
            class="demo-next"
            @click="open(index + 1)"
          >
            Next →
          </button>
        </div>
      </li>
    </ol>

    <div class="demo-pic">
      <PromoStepPicture
        :frame="frame"
        :all="step.frames"
        :step="picked"
      />
    </div>

    <div
      v-if="phone"
      class="demo-detail"
    >
      <p>{{ step.text }}</p>
      <PromoStepCode
        :lines="lines"
        :label="label"
        :href="href"
      />
    </div>
  </div>
</template>
