<script setup lang="ts">
// One frame of the Developers' hero: a still from the admin, with a smaller picture or a request over it,
// and a ring drawn round the thing that's the developer's. The ring sits in its own layer over the
// picture, free to run past its edges like a note on a printout.
import type { Side } from '~/utils/sketch'

export interface StepFrame {
  file: string
  line: number
  hold: number
  src: string
  alt: string
  inset?: { src: string, alt: string, label: string }
  request?: { line: string, status: number, message: string, full: string }
  mark?: { box: [left: number, top: number, width: number, height: number], label: string, side: Side }
}
// `step` keys the ring, so it's drawn once when a step opens, not again on each of its frames
const props = defineProps<{ frame: StepFrame, all?: StepFrame[], step: number }>()
const pictures = computed(() => [...new Set((props.all ?? [props.frame]).map(frame => frame.src))])
const id = useId()
const still = ref(false)
onMounted(() => still.value = prefersStill())
// Pixels to a unit of the handwriting, whose x-height is 5 units
const phone = usePhone()
const SCALE = computed(() => phone.value ? 2.4 : 3)

// Over or under a ring in the picture's left half, the word runs right from its arrow
const leftHalf = computed(() => props.frame.mark ? props.frame.mark.box[0] + props.frame.mark.box[2] / 2 < 50 : false)
const label = computed(() => props.frame.mark ? handWriting(props.frame.mark.label, props.frame.mark.side, leftHalf.value) : undefined)
// Where the word goes, in percent of the picture, beside the ring on its side
const labelAt = computed(() => {
  const mark = props.frame.mark
  if (!mark || !label.value) {
    return {}
  }
  const [left, top, width, height] = mark.box
  const size = { width: `${label.value.width * SCALE.value}px`, height: `${label.value.height * SCALE.value}px` }
  const middle = `calc(${top + height / 2}% - ${label.value.height * SCALE.value * 0.55}px)`
  if (mark.side === 'top' || mark.side === 'bottom') {
    // Its arrow points at the middle of the ring
    const x = leftHalf.value ? `calc(${left + width / 2}% - ${1.6 * SCALE.value}px)` : `calc(${left + width / 2}% - ${(label.value.width - 1.5) * SCALE.value}px)`
    return mark.side === 'top'
      ? { ...size, left: x, bottom: `calc(${100 - top}% + 4px)` }
      : { ...size, left: x, top: `calc(${top + height}% + 6px)` }
  }
  if (mark.side === 'left') {
    return { ...size, right: `calc(${100 - left}% + 8px)`, top: middle }
  }
  return { ...size, left: `calc(${left + width}% + 8px)`, top: middle }
})
</script>

<template>
  <figure class="step-pic">
    <div class="step-pics">
      <PromoImg
        v-for="src in pictures"
        :key="src"
        :src="src"
        :alt="src === frame.src ? frame.alt : ''"
        :aria-hidden="src !== frame.src"
        :class="{ on: src === frame.src }"
        :width="1120"
        :height="700"
      />
      <svg
        v-if="frame.mark"
        :key="`dim-${step}`"
        class="dim"
        viewBox="0 0 160 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <mask :id="`${id}-hole`">
          <rect
            width="160"
            height="100"
            fill="white"
          />
          <ellipse
            v-bind="sketchHole(frame.mark.box)"
            fill="black"
          />
        </mask>
        <rect
          width="160"
          height="100"
          :mask="`url(#${id}-hole)`"
        />
      </svg>
      <div
        v-if="frame.inset"
        :key="frame.inset.src"
        class="inset"
      >
        <span class="inset-label">{{ frame.inset.label }}</span>
        <PromoImg
          :src="frame.inset.src"
          :alt="frame.inset.alt"
          :width="880"
          :height="550"
        />
      </div>
    </div>
    <div
      v-if="frame.mark && label"
      class="step-over"
    >
      <svg
        :key="`ring-${step}`"
        class="sketch"
        viewBox="0 0 160 100"
        aria-hidden="true"
      >
        <mask :id="`${id}-pen`">
          <!-- Inside a mask CSS doesn't animate, so the pen moves with SMIL: quick off the mark,
               a little slower round the far side, then a flick -->
          <path
            class="pen"
            :d="sketchPath(frame.mark.box)"
            pathLength="1"
            :stroke-dashoffset="still ? 0 : 1.02"
          ><animate
            v-if="!still"
            attributeName="stroke-dashoffset"
            values="1.02;0.62;0.3;0"
            keyTimes="0;0.3;0.7;1"
            calcMode="spline"
            keySplines=".2 .6 .5 1;0 0 1 1;.5 0 .7 .4"
            dur="0.8s"
            fill="freeze"
          /></path>
        </mask>
        <path
          class="ink"
          :d="sketchShape(frame.mark.box)"
          :mask="`url(#${id}-pen)`"
        />
      </svg>
      <svg
        :key="`word-${step}`"
        class="word"
        :viewBox="`-1 -1 ${label.width + 2} ${label.height + 2}`"
        :style="labelAt"
        aria-hidden="true"
      >
        <path
          v-for="(stroke, index) in label.strokes"
          :key="index"
          :d="stroke"
          pathLength="1"
          :style="{ animationDelay: `${0.85 + index * 0.07}s` }"
        />
      </svg>
    </div>
    <div
      v-if="frame.request"
      class="request"
      :title="frame.request.full"
    >
      <code class="req-line">{{ frame.request.line }}</code>
      <p><b>{{ frame.request.status }}</b> {{ frame.request.message }}</p>
    </div>
  </figure>
</template>
