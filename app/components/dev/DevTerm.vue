<script setup lang="ts">
/*
 * A terminal that plays `script` at `t`, the ms since its step opened. Lines fill from the top; once
 * the window is full it scrolls with the newest line, unless the reader has scrolled back, when a
 * Latest button takes them down again.
 */
const props = defineProps<{ script: TermEvent[], t: number, title?: string, label?: string }>()
const times = computed(() => timeTerm(props.script).times)
const screen = computed(() => playTerm(props.script, times.value, props.t))
const lines = computed(() => screen.value.lines.map(lineParts))

const body = useTemplateRef<HTMLElement>('body')
const following = ref(true)
function latest() {
  following.value = true
  follow()
}
function follow() {
  if (body.value && following.value) {
    body.value.scrollTop = body.value.scrollHeight
  }
}
// The reader scrolling up stops the following; back at the bottom, it resumes
const atBottom = () => !body.value || body.value.scrollTop + body.value.clientHeight >= body.value.scrollHeight - 4
function readerScrolled() {
  requestAnimationFrame(() => following.value = atBottom())
}
function scrolled() {
  if (!following.value && atBottom()) {
    following.value = true
  }
}
watch(lines, () => nextTick(follow), { flush: 'post' })
watch(() => [props.script, props.t < 50], () => {
  following.value = true
  nextTick(follow)
})
onMounted(follow)
</script>

<template>
  <div class="ds-term">
    <div class="ds-cap">
      <i /><i /><i /><span>{{ title ?? 'Terminal · my-project' }}</span>
    </div>
    <div class="ds-term-wrap">
      <div
        ref="body"
        class="ds-term-body ds-scroll"
        tabindex="0"
        role="region"
        :aria-label="label ?? 'Terminal output'"
        @wheel.passive="readerScrolled"
        @touchmove.passive="readerScrolled"
        @keydown="readerScrolled"
        @scroll.passive="scrolled"
      >
        <pre><span
          v-for="(line, index) in lines"
          :key="index"
          class="ds-line"
        ><template
          v-for="(part, n) in line"
          :key="n"
        ><span
          v-if="part[1]"
          :class="`t-${part[1]}`"
        >{{ part[0] }}</span><template v-else>{{ part[0] }}</template></template><i
          v-if="index === screen.caret"
          class="ds-caret"
        /></span></pre>
      </div>
      <button
        v-if="!following"
        type="button"
        class="ds-latest"
        @click="latest"
      >
        ↓ Latest
      </button>
      <kbd
        v-if="screen.key"
        class="ds-key"
      >{{ screen.key === 'Enter' ? '⏎ Enter' : screen.key }}</kbd>
    </div>
  </div>
</template>
