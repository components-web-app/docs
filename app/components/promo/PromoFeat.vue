<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// A feature: the words beside a clip, an illustration or a chat with an assistant. `flip` puts the picture
// first; `items` is a short list under the words. `soon` is a video still to record: a dashed placeholder saying
// what it will show (its style is in the page's own CSS, e.g. agencies.css).
interface Feature {
  title: string
  text: string
  items?: string[]
  small?: string
  flip?: boolean
  code?: { sample: string, caption: string }
  clip?: { wide: string, tall: string, label: string, name: string, keepWide?: boolean }
  ill?: { src: string, alt: string }
  chat?: { ask: string, steps: string[], found: string, reply: string, label: string }
  soon?: { title: string, text: string }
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
        <ul
          v-if="feature.items"
          class="feat-items"
        >
          <NightHtml
            v-for="item in feature.items"
            :key="item"
            as="li"
            :html="item"
          />
        </ul>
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
      <PromoAssistant
        v-else-if="feature.chat"
        v-bind="feature.chat"
      />
      <figure
        v-else-if="feature.soon"
        class="soon"
      >
        <UIcon
          name="i-heroicons-video-camera"
          class="soon-icon"
        />
        <figcaption>
          <b>{{ feature.soon.title }}</b>
          {{ feature.soon.text }}
        </figcaption>
      </figure>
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
