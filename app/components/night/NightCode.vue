<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// A code block drawn line by line. `short` is for a few lines of a file, with nothing to copy.
const props = defineProps<{ sample?: CodeSample, path: string, short?: boolean }>()
const parts = computed(() => props.path.split(/(?<=\/)/))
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
    ><code><span
      v-for="(line, index) in sample?.lines"
      :key="index"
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
