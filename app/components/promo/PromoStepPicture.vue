<script setup lang="ts">
// One frame of the Developers' hero: a still from the admin, sometimes with a smaller picture over it,
// and a ring drawn round the thing that's the developer's. The ring sits in its own layer over the
// picture, free to run past its edges like a note on a printout.
import type { Side } from '~/utils/sketch'

export interface StepFrame {
  file: string
  /** The first and last lines of the file to show */
  lines: [from: number, to: number]
  hold: number
  /** The picture's own width and height */
  size: [width: number, height: number]
  src: string
  alt: string
  inset?: { src: string, size: [width: number, height: number], alt: string, label: string }
  /** `phoneSide`, if the word needs another place on a narrow screen */
  mark?: { box: [left: number, top: number, width: number, height: number], label: string, side: Side, phoneSide?: Side }
}
// `step` keys the ring, so it's drawn once when a step opens, not again on each of its frames
const props = defineProps<{ frame: StepFrame, all?: StepFrame[], step: number }>()
const pictures = computed(() => [...new Set((props.all ?? [props.frame]).map(frame => frame.src))])
const id = useId()
const aspect = computed(() => props.frame.size[0] / props.frame.size[1])
const box = computed(() => `0 0 ${(aspect.value * 100).toFixed(2)} 100`)
const still = ref(false)
onMounted(() => still.value = prefersStill())
// Pixels to a unit of the handwriting, whose x-height is 5 units
const phone = usePhone()
const SCALE = computed(() => phone.value ? 2.4 : 3)
const side = computed(() => (phone.value && props.frame.mark?.phoneSide) || props.frame.mark?.side || 'right')

// Over or under a ring in the picture's left half, the word runs right from its arrow
const leftHalf = computed(() => props.frame.mark ? props.frame.mark.box[0] + props.frame.mark.box[2] / 2 < 50 : false)
const label = computed(() => props.frame.mark ? handWriting(props.frame.mark.label, side.value, leftHalf.value) : undefined)
// Where the word goes, in percent of the picture, beside the ring on its side
const labelAt = computed(() => {
  const mark = props.frame.mark
  if (!mark || !label.value) {
    return {}
  }
  const [left, top, width, height] = mark.box
  const size = { width: `${label.value.width * SCALE.value}px`, height: `${label.value.height * SCALE.value}px` }
  const middle = `calc(${top + height / 2}% - ${label.value.height * SCALE.value * 0.55}px)`
  if (side.value === 'top' || side.value === 'bottom') {
    // Its arrow points at the middle of the ring
    const x = leftHalf.value ? `calc(${left + width / 2}% - ${1.6 * SCALE.value}px)` : `calc(${left + width / 2}% - ${(label.value.width - 1.5) * SCALE.value}px)`
    return side.value === 'top'
      ? { ...size, left: x, bottom: `calc(${100 - top}% + 4px)` }
      : { ...size, left: x, top: `calc(${top + height}% + 6px)` }
  }
  if (side.value === 'left') {
    return { ...size, right: `calc(${100 - left}% + 8px)`, top: middle }
  }
  return { ...size, left: `calc(${left + width}% + 8px)`, top: middle }
})
</script>

<template>
  <figure
    class="step-pic"
    :style="{ aspectRatio: `${frame.size[0]} / ${frame.size[1]}` }"
  >
    <div class="step-pics">
      <PromoImg
        v-for="src in pictures"
        :key="src"
        :src="src"
        :alt="src === frame.src ? frame.alt : ''"
        :aria-hidden="src !== frame.src"
        :class="{ on: src === frame.src }"
        :width="frame.size[0]"
        :height="frame.size[1]"
      />
      <svg
        v-if="frame.mark"
        :key="`dim-${step}`"
        class="dim"
        :viewBox="box"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <mask :id="`${id}-hole`">
          <rect
            :width="aspect * 100"
            height="100"
            fill="white"
          />
          <ellipse
            v-bind="sketchHole(frame.mark.box, aspect)"
            fill="black"
          />
        </mask>
        <rect
          :width="aspect * 100"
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
          :width="frame.inset.size[0]"
          :height="frame.inset.size[1]"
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
        :viewBox="box"
        aria-hidden="true"
      >
        <mask :id="`${id}-pen`">
          <!-- Inside a mask CSS doesn't animate, so the pen moves with SMIL: quick off the mark,
               a little slower round the far side, then a flick -->
          <path
            class="pen"
            :d="sketchPath(frame.mark.box, aspect)"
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
          :d="sketchShape(frame.mark.box, aspect)"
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
  </figure>
</template>
