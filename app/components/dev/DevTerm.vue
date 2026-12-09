<script setup lang="ts">
/*
 * A terminal that plays `script` at `t`, the ms since its step opened. Lines fill from the top; once
 * the window is full, it scrolls a line at a time to keep the newest line at the bottom, and never back.
 */
const props = defineProps<{ script: TermEvent[], t: number, title?: string }>()
const times = computed(() => timeTerm(props.script).times)
const screen = computed(() => playTerm(props.script, times.value, props.t))
const lines = computed(() => screen.value.lines.map(lineParts))

const body = useTemplateRef<HTMLElement>('body')
const text = useTemplateRef<HTMLElement>('text')
const shift = ref(0)
function follow() {
  if (!body.value || !text.value) {
    return
  }
  const style = getComputedStyle(body.value)
  const room = body.value.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
  shift.value = Math.max(shift.value, text.value.offsetHeight - room)
}
watch(lines, () => nextTick(follow), { flush: 'post' })
// A new script, or the same one from the start, begins at the top
watch(() => props.script, () => shift.value = 0)
watch(() => props.t, (now, before) => {
  if (now < before) {
    shift.value = 0
  }
})
onMounted(follow)
</script>

<template>
  <div class="ds-term">
    <div class="ds-cap">
      <i /><i /><i /><span>{{ title ?? 'my-project — zsh' }}</span>
    </div>
    <div
      ref="body"
      class="ds-term-body"
    >
      <pre
        ref="text"
        :style="{ translate: `0 ${-shift}px` }"
      ><span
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
      <kbd
        v-if="screen.key"
        class="ds-key"
      >{{ screen.key === 'Enter' ? '⏎ Enter' : screen.key }}</kbd>
    </div>
  </div>
</template>
