<script setup lang="ts">
import { withBase } from 'ufo'

/*
 * An assistant changing the site: a terminal where someone asks for the change and the assistant
 * saves it as a draft, then a clip of the editor publishing that draft. The terminal is a real
 * session redrawn (DevTerm.vue) and plays with the scroll, forwards and back, while its section is pinned;
 * once its reply is in, the clip plays with the scroll too. Until the reply, the page shows the sign's old wording
 * (a still of the same page before the change) over the clip. With reduced motion both show their end. `label` describes it to screen readers.
 */
const props = defineProps<{ ask: string, steps: string[], found: string, reply: string, label: string }>()

const script = computed<TermEvent[]>(() => [
  { do: 'print', lines: ['{c:❯} '], wait: 0 },
  { do: 'type', text: props.ask, wait: 300 },
  { do: 'key', key: 'Enter' },
  ...props.steps.flatMap((step, index): TermEvent[] => [
    { do: 'print', lines: [''] },
    { do: 'spin', text: `Calling ${step}…`, done: `{gr:  Called ${step}}`, ms: 1200 },
    ...(index < props.steps.length - 1 ? [{ do: 'print', lines: ['', `{b:●} ${props.found}`] } as TermEvent] : [])
  ]),
  { do: 'print', lines: ['', `{b:●} ${props.reply}`], wait: 500 }
])
const timing = computed(() => timeTerm(script.value))
const end = computed(() => timing.value.end)
// When the assistant's reply is printed: the page shows the old sign until then
const replyAt = computed(() => timing.value.times.at(-1) ?? 0)

const { baseURL } = useRuntimeConfig().app
const clip = (name: string) => withBase(`/clips/${name}`, baseURL)
const figure = useTemplateRef('figure')
const video = useTemplateRef('video')
const t = ref(0)
const still = ref(false)
const replied = computed(() => t.value >= replyAt.value)
let stop: (() => void) | undefined

// The part of the scroll the terminal plays over; the clip plays with the rest of it
const TERM = 0.5

onMounted(async () => {
  if (prefersStill()) {
    still.value = true
    t.value = 1e9
    return
  }
  const { gsap, ScrollTrigger } = await loadGsap()
  if (!figure.value) {
    return
  }
  const section = figure.value.closest<HTMLElement>('section') ?? figure.value
  const fits = section.offsetHeight < innerHeight * 0.9
  const progress = { p: 0 }
  const tween = gsap.to(progress, {
    p: 1,
    ease: 'none',
    // The feature holds still in the middle of the screen while it plays; where it's taller than the screen
    // (phones), it plays as the picture passes instead
    scrollTrigger: fits
      ? { trigger: section, start: 'center center', end: () => `+=${Math.round(innerHeight)}`, pin: true, scrub: 0.6, invalidateOnRefresh: true }
      : { trigger: figure.value, start: 'top 70%', end: 'bottom 30%', scrub: 0.6, invalidateOnRefresh: true },
    onUpdate: () => {
      t.value = Math.min(progress.p / TERM, 1) * (end.value + 400)
      const element = video.value
      if (!element) {
        return
      }
      if (progress.p > TERM * 0.8 && !element.getAttribute('src')) {
        element.src = clip('assistant-publish.mp4')
      }
      const at = Math.max(0, (progress.p - TERM) / (1 - TERM))
      if (element.duration) {
        element.currentTime = at * element.duration
      }
    }
  })
  const unwatch = refreshOnLayout(ScrollTrigger)
  stop = () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    unwatch()
  }
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <figure
    ref="figure"
    class="asst"
    role="img"
    :aria-label="label"
  >
    <DevTerm
      class="asst-term"
      :script="script"
      :t="t"
      title="Claude Code · cheese-and-co"
      aria-hidden="true"
    />
    <div
      class="asst-page"
      aria-hidden="true"
    >
      <div class="asst-bar">
        <i /><i /><i />
        <span>cheeseandco.example/cheeses</span>
      </div>
      <video
        ref="video"
        muted
        playsinline
        preload="metadata"
        :poster="clip(still ? 'assistant-publish-end.webp' : 'assistant-publish-start.webp')"
        width="1280"
        height="800"
      />
      <img
        v-if="!replied"
        class="asst-before"
        :src="clip('assistant-publish-before.webp')"
        alt=""
        width="1280"
        height="800"
      >
    </div>
  </figure>
</template>
