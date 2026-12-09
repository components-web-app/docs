<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// A code block drawn line by line. `short` is for a few lines of a file, with nothing to copy. `fold`
// numbers the lines and folds the namespace and imports into one row, as an editor does; the reader
// can open them.
const props = defineProps<{ sample?: CodeSample, path: string, short?: boolean, fold?: boolean }>()
const parts = computed(() => props.path.split(/(?<=\/)/))
const open = ref(false)
const folded = computed(() => props.fold ? codeFold(props.sample?.text) : undefined)
// Each line with its number; folded, the namespace and imports are one row numbered by their first line
const rows = computed(() => (props.sample?.lines ?? []).flatMap((line, index) => {
  const at = folded.value
  const first = !!at && index === at.start
  if (!at || open.value || index < at.start || index > at.end) {
    return [{ line, n: index + 1, first, folded: false }]
  }
  return first ? [{ line, n: index + 1, first, folded: true }] : []
}))
</script>

<template>
  <div class="cb">
    <div class="cap">
      <NightFileIcon :file="path" />
      <span class="cb-path"><template
        v-for="(part, index) in parts"
        :key="index"
      >{{ part }}<wbr></template></span>
      <NightCopy
        v-if="!short"
        :text="sample?.text ?? ''"
      />
    </div>
    <pre
      :tabindex="short ? undefined : 0"
      :aria-label="path"
      :class="{ 'cb-numbered': fold }"
    ><code><span
      v-for="row in rows"
      :key="row.n"
      :data-n="fold ? row.n : undefined"
      :class="{ 'cb-folded': row.folded }"
      :style="{ '--i': row.folded ? 0 : row.line.indent }"
    ><NightFold
      v-if="row.first"
      :open="open"
      :label="folded!.label"
      @toggle="open = !open"
    /><template
      v-for="(part, n) in row.folded ? [] : row.line.parts"
      :key="n"
    ><i
      v-if="part[1] !== undefined"
      :class="`c${part[1]}`"
    >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template></span></code></pre>
  </div>
</template>
