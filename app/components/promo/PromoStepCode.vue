<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// A few lines of a real file, with its path above and a link to the whole of it
defineProps<{ lines: CodeSample['lines'], label: string, href: string }>()
</script>

<template>
  <figure class="step-code cb">
    <figcaption>
      <span>{{ label }}</span>
      <a
        :href="href"
        target="_blank"
        rel="noopener"
      >Whole file ↗</a>
    </figcaption>
    <pre><code><span
      v-for="(line, index) in lines"
      :key="index"
      :style="{ '--i': line.indent }"
    ><template
      v-for="(part, n) in line.parts"
      :key="n"
    ><i
      v-if="part[1] !== undefined"
      :class="`c${part[1]}`"
    >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template></span></code></pre>
  </figure>
</template>
