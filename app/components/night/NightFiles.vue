<script setup lang="ts">
import { withBase } from 'ufo'
import type { CodeSample } from '#shared/code-samples'

/**
 * One picture of a page in five parts. Picking a part lights it up and shows its file. Every file
 * keeps its space, so nothing below moves. `at` and `phone` say where a part is in the wide and the
 * tall picture, in percent: left, top, width, height.
 */
interface PageFile { id: string, label: string, text: string, sample: string, path: string, view?: boolean, at: number[], phone: number[] }
const props = defineProps<{ files: PageFile[], samples: Record<string, CodeSample>, alt: string }>()
const { baseURL } = useRuntimeConfig().app
const url = (name: string) => withBase(`/images/built-for/dev-${name}.webp`, baseURL)

const picked = ref('component')
const file = computed(() => props.files.find(item => item.id === picked.value))
const place = (item?: PageFile) => Object.fromEntries((['at', 'phone'] as const)
  .flatMap(shape => item?.[shape].map((value, index) => [`--${shape}-${'xywh'[index]}`, `${value}%`]) ?? []))
const PICTURES = [['base', 'edit'], ['lit view', 'view'], ['lit edit', 'edit']] as const
</script>

<template>
  <div class="which">
    <div>
      <figure
        class="pic"
        :class="{ viewing: file?.view }"
        :style="place(file)"
      >
        <picture
          v-for="[name, mode] in PICTURES"
          :key="name"
          :class="name"
        >
          <source
            media="(max-width:700px)"
            :srcset="url(`phone-${mode}`)"
            width="780"
            height="1400"
          >
          <img
            :src="url(`page-${mode}`)"
            width="1920"
            height="1320"
            :alt="name === 'base' ? alt : ''"
          >
        </picture>
        <button
          v-for="item in files"
          :key="item.id"
          type="button"
          class="hit"
          tabindex="-1"
          aria-hidden="true"
          :style="place(item)"
          @click="picked = item.id"
        />
        <i class="ring" />
      </figure>
      <div
        class="choose"
        role="group"
        aria-label="Show the file for"
      >
        <button
          v-for="item in files"
          :key="item.id"
          type="button"
          :aria-pressed="item.id === picked"
          @click="picked = item.id"
        >
          {{ item.label }}
        </button>
      </div>
      <div
        class="says"
        aria-live="polite"
      >
        <p
          v-for="item in files"
          :key="item.id"
          :class="{ on: item.id === picked }"
        >
          {{ item.text }}
        </p>
      </div>
    </div>
    <div class="files">
      <div
        v-for="item in files"
        :key="item.id"
        :class="{ on: item.id === picked }"
      >
        <h3>{{ item.label }}</h3>
        <p>{{ item.text }}</p>
        <NightCode
          :sample="samples[item.sample]"
          :path="item.path"
        />
      </div>
    </div>
    <slot />
  </div>
</template>
