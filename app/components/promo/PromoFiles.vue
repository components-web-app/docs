<script setup lang="ts">
import { withBase } from 'ufo'
import type { CodeSample } from '#shared/code-samples'

/**
 * One picture of a page in five parts, with a tab for each. Picking a part lights it up and shows
 * its file; every file keeps its space, so nothing below moves. `at` and `phone` say where a part
 * is in the wide and the tall picture, in percent: left, top, width, height.
 */
interface PageFile { id: string, label: string, text: string, sample: string, path: string, view?: boolean, at: number[], phone: number[] }
const props = defineProps<{ files: PageFile[], samples: Record<string, CodeSample>, alt: string }>()
const { baseURL } = useRuntimeConfig().app
const url = (name: string) => withBase(`/images/built-for/dev-${name}.webp`, baseURL)
const PICTURES = [['base', 'edit'], ['lit v', 'view'], ['lit e', 'edit']] as const

const phone = usePhone()
const picked = ref('component')
const moving = ref(false)
const whole = ref<string[]>([])
const tabs = useTemplateRef<HTMLButtonElement[]>('tabs')
const file = computed(() => props.files.find(item => item.id === picked.value))
const box = (item?: PageFile) => (phone.value ? item?.phone : item?.at) ?? [0, 0, 0, 0]
const place = (item?: PageFile) => {
  const [x = 0, y = 0, w = 0, h = 0] = box(item)
  return { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }
}
const lit = computed(() => {
  const [x = 0, y = 0, w = 0, h = 0] = box(file.value)
  return { clipPath: `inset(${y}% ${Math.max(0, 100 - x - w)}% ${Math.max(0, 100 - y - h)}% ${x}%)` }
})
// Long files on phones: the first lines, then the whole file on request
const cut = (item: PageFile) => phone.value && !whole.value.includes(item.id) && (props.samples[item.sample]?.lines.length ?? 0) >= 16

// Arrow keys, Home and End move between the tabs
function key(event: KeyboardEvent, index: number) {
  const count = props.files.length
  const next = ({ ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 } as Record<string, number>)[event.key]
  if (next === undefined) {
    return
  }
  event.preventDefault()
  const target = (next + count) % count
  picked.value = props.files[target]?.id ?? picked.value
  tabs.value?.[target]?.focus()
}

onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => moving.value = true)))
</script>

<template>
  <div
    class="which"
    :class="{ viewing: file?.view, move: moving }"
  >
    <div
      class="seg"
      role="tablist"
      aria-label="Show the file for"
    >
      <button
        v-for="(item, index) in files"
        :id="`tab-${item.id}`"
        ref="tabs"
        :key="item.id"
        type="button"
        role="tab"
        :aria-selected="item.id === picked"
        :aria-controls="`file-${item.id}`"
        :tabindex="item.id === picked ? 0 : -1"
        @click="picked = item.id"
        @keydown="key($event, index)"
      >
        {{ item.label }}
      </button>
    </div>
    <figure class="pic">
      <div class="frame">
        <picture
          v-for="[name, mode] in PICTURES"
          :key="name"
          :class="name"
          :style="name === 'base' ? undefined : lit"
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
        <i
          class="ring"
          :style="place(file)"
        />
        <button
          v-for="item in files"
          :key="item.id"
          type="button"
          class="hit"
          :class="`h-${item.id}`"
          tabindex="-1"
          aria-hidden="true"
          :aria-pressed="item.id === picked"
          :style="place(item)"
          @click="picked = item.id"
        >
          <span>{{ item.label }}</span>
        </button>
      </div>
    </figure>
    <!-- Every part's words share one place, so the tallest sets the height and nothing below moves -->
    <div class="says">
      <p
        v-for="item in files"
        :key="item.id"
        :class="{ on: item.id === picked }"
        :aria-hidden="item.id !== picked"
      >
        {{ item.text }}
      </p>
    </div>
    <div class="files">
      <div
        v-for="item in files"
        :id="`file-${item.id}`"
        :key="item.id"
        role="tabpanel"
        :aria-labelledby="`tab-${item.id}`"
        :class="{ on: item.id === picked }"
      >
        <NightCode
          :class="{ cut: cut(item) }"
          :sample="samples[item.sample]"
          :path="item.path"
        />
        <button
          v-if="cut(item)"
          type="button"
          class="whole"
          @click="whole.push(item.id)"
        >
          See the whole file
        </button>
      </div>
    </div>
  </div>
</template>
