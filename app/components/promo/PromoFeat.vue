<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// A feature: the words beside a clip or an illustration. `flip` puts the picture first.
interface Feature {
  title: string
  text: string
  small?: string
  flip?: boolean
  code?: { sample: string, caption: string }
  clip?: { wide: string, tall: string, label: string, name: string }
  ill?: { src: string, alt: string }
}
defineProps<{ feature: Feature, samples?: Record<string, CodeSample> }>()
</script>

<template>
  <section
    class="feat"
    :class="{ flip: feature.flip }"
  >
    <div class="wrap">
      <div class="say">
        <NightHtml
          as="h2"
          :html="feature.title"
        />
        <NightHtml
          as="p"
          :html="feature.text"
        />
        <NightCode
          v-if="feature.code"
          class="bit"
          :sample="samples?.[feature.code.sample]"
          :path="feature.code.caption"
          short
        />
        <NightHtml
          v-if="feature.small"
          as="p"
          class="small"
          :html="feature.small"
        />
      </div>
      <PromoClip
        v-if="feature.clip"
        v-bind="feature.clip"
      />
      <figure
        v-else-if="feature.ill"
        class="ill"
      >
        <PromoImg
          :src="feature.ill.src"
          :alt="feature.ill.alt"
          :width="303"
          :height="303"
        />
      </figure>
    </div>
  </section>
</template>
