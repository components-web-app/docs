<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'
import type { StepFrame } from './PromoStepPicture.vue'

/**
 * Developers' hero: what the admin shows on the left, the real file behind it on the right, one step at a
 * time. A step stays until the visitor picks another, with the tabs or Back and Next. When a step opens,
 * its frames play through once (typing, a ring drawn round something); with reduced motion it opens on
 * its last frame.
 */
interface File { id: string, tab: string | false, theme: string, path: string, sample: string }
interface Step { name: string, caption: string, note?: string, noteFile?: string, frames: StepFrame[] }
const props = defineProps<{
  files: File[]
  steps: Step[]
  source: string
  setup: { commands: string[], text: string }
  samples: Record<string, CodeSample>
}>()

const AROUND = 8
const picked = ref(0)
const frameIndex = ref(0)
const step = computed(() => props.steps[picked.value]!)
const frame = computed(() => step.value.frames[frameIndex.value]!)
const tabs = computed(() => props.files.filter(file => file.tab))
const fileOf = (id: string) => props.files.find(file => file.id === id)!
const linesOf = (id: string) => props.samples[fileOf(id).sample]?.lines ?? []
const label = (file: File) => `${file.theme} theme · ${file.path}`

// The lines round the lit one, the same number every time so nothing moves
const around = computed(() => {
  const lines = linesOf(frame.value.file)
  const start = Math.max(0, Math.min(frame.value.line - AROUND / 2 - 1, lines.length - AROUND))
  return lines.slice(start, start + AROUND).map((line, index) => ({ line, number: start + index + 1 }))
})

const stepTabs = useTemplateRef<HTMLButtonElement[]>('stepTabs')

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
  picked.value = index
  // On phones the tabs scroll sideways: keep the open one in view
  stepTabs.value?.[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  if (prefersStill()) {
    frameIndex.value = step.value.frames.length - 1
    return
  }
  frameIndex.value = 0
  play()
}

// The step tabs: arrow keys, Home and End move between them
function key(event: KeyboardEvent, index: number) {
  const count = props.steps.length
  const target = ({ ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 } as Record<string, number>)[event.key]
  if (target === undefined) {
    return
  }
  event.preventDefault()
  const next = (target + count) % count
  open(next)
  stepTabs.value?.[next]?.focus()
}

// A whole file, in a dialog
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const shown = ref('')
function showFile(id: string) {
  shown.value = id
  dialog.value?.showModal()
}

onMounted(() => {
  frameIndex.value = prefersStill() ? step.value.frames.length - 1 : 0
  play()
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="hero-steps">
    <div class="step-tabs-wrap">
      <div
        class="seg step-tabs"
        role="tablist"
        aria-label="Steps"
      >
        <button
          v-for="(item, index) in steps"
          :id="`step-tab-${index}`"
          ref="stepTabs"
          :key="item.name"
          type="button"
          role="tab"
          :aria-selected="picked === index"
          aria-controls="step-panel"
          :tabindex="picked === index ? 0 : -1"
          @click="open(index)"
          @keydown="key($event, index)"
        >
          <b class="num">{{ index + 1 }}</b> {{ item.name }}
        </button>
      </div>
    </div>
    <div
      id="step-panel"
      role="tabpanel"
      :aria-labelledby="`step-tab-${picked}`"
      class="step-panel"
    >
      <p class="step-caption">
        {{ step.caption }}
      </p>
      <div class="step-pair">
        <div class="step-right">
          <PromoStepPicture
            :frame="frame"
            :all="step.frames"
            :step="picked"
          />
          <button
            v-if="step.note && step.noteFile"
            type="button"
            class="note"
            @click="showFile(step.noteFile)"
          >
            {{ step.note }}
          </button>
        </div>
        <div class="step-code">
          <ol
            class="file-tabs"
            aria-label="Files"
          >
            <li
              v-for="file in tabs"
              :key="file.id"
              :class="{ on: frame.file === file.id }"
              :aria-current="frame.file === file.id ? 'true' : undefined"
            >
              {{ file.tab }}
            </li>
          </ol>
          <div class="cb">
            <div class="cap">
              <NightFileIcon :file="fileOf(frame.file).path" />
              <span class="cb-path">{{ label(fileOf(frame.file)) }}</span>
            </div>
            <pre><code><span
              v-for="row in around"
              :key="`${frame.file}-${row.number}`"
              :class="{ shown: row.number === frame.line }"
              :style="{ '--i': row.line.indent }"
            ><template
              v-for="(part, n) in row.line.parts"
              :key="n"
            ><i
              v-if="part[1] !== undefined"
              :class="`c${part[1]}`"
            >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template></span></code></pre>
          </div>
          <button
            type="button"
            class="whole"
            @click="showFile(frame.file)"
          >
            See the whole file
          </button>
          <p class="setup">
            <template
              v-for="(command, index) in setup.commands"
              :key="command"
            >
              <span
                v-if="index"
                aria-hidden="true"
              > → </span><code>{{ command }}</code>
            </template>
            <span class="say">{{ setup.text }}</span>
          </p>
        </div>
      </div>
      <div class="step-moves">
        <button
          v-if="picked > 0"
          type="button"
          class="back"
          @click="open(picked - 1)"
        >
          ← Back
        </button>
        <button
          v-if="picked < steps.length - 1"
          type="button"
          class="next"
          @click="open(picked + 1)"
        >
          Next: {{ steps[picked + 1]!.name }} →
        </button>
        <button
          v-else
          type="button"
          class="next"
          @click="showFile(frame.file)"
        >
          See the files
        </button>
      </div>
    </div>

    <dialog
      ref="dialog"
      class="file-dialog"
      aria-label="The files"
      @click.self="dialog?.close()"
    >
      <div class="file-dialog-in">
        <div
          class="file-pick"
          role="group"
          aria-label="Files"
        >
          <button
            v-for="file in files.filter(item => item.tab || item.id === shown)"
            :key="file.id"
            type="button"
            :aria-pressed="shown === file.id"
            @click="shown = file.id"
          >
            {{ file.tab || `${file.theme} theme’s Title.vue` }}
          </button>
          <button
            type="button"
            class="close"
            @click="dialog?.close()"
          >
            Close
          </button>
        </div>
        <template v-if="shown">
          <NightCode
            :sample="samples[fileOf(shown).sample]"
            :path="label(fileOf(shown))"
          />
          <a
            class="on-github"
            :href="`${source}${fileOf(shown).theme}/${fileOf(shown).path}`"
            target="_blank"
            rel="noopener"
          >{{ fileOf(shown).theme }}/{{ fileOf(shown).path }} on GitHub</a>
        </template>
      </div>
    </dialog>
  </div>
</template>
