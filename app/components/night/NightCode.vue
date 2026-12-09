<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// A code block drawn line by line, so `lit` lines (numbered from 1) can stand out. Copy always
// gives the whole file. `short` is for a few lines of one, with nothing to copy.
const props = defineProps<{ sample?: CodeSample, path: string, lit?: number[], short?: boolean }>()
const pre = useTemplateRef('pre')
const parts = computed(() => props.path.split(/(?<=\/)/))
const isLit = (line: number) => !!props.lit?.includes(line)

defineExpose({ pre })
</script>

<template>
  <div
    class="cb"
    :class="{ picked: lit?.length }"
  >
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
      ref="pre"
      :tabindex="short ? undefined : 0"
      :aria-label="path"
    ><code><span
      v-for="(line, index) in sample?.lines"
      :key="index"
      :class="{ lit: isLit(index + 1), gap: isLit(index + 1) && index + 1 !== lit?.[0] && !isLit(index) }"
      :style="{ '--i': line.indent }"
    ><template
      v-for="(part, n) in line.parts"
      :key="n"
    ><i
      v-if="part[1] !== undefined"
      :class="`c${part[1]}`"
    >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template></span></code></pre>
  </div>
</template>
