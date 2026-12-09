<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// Pick a feature and its lines light up in the code. Without JavaScript every file and every
// explanation is shown.
type Feature = { id: string, title: string, file: string, lines: number[], text: string, link: { label: string, to: string }, images: { src: string, width: number, height: number, alt: string }[] }
type File = { id: string, name: string, path: string }
const props = defineProps<{ features: Feature[], files: File[], samples: Record<string, CodeSample> }>()

const js = ref(false)
const picked = ref('')
const file = ref(props.files[0]?.id)
const full = ref(false)
const phone = ref(false)
const root = useTemplateRef('root')
let query: MediaQueryList | undefined

const feature = computed(() => props.features.find(item => item.id === picked.value))
const lit = (id: string) => feature.value?.file === id ? feature.value.lines : undefined

// Scrolls the code and the row of buttons, never the page
async function pick(id: string) {
  picked.value = id
  full.value = false
  if (feature.value) {
    file.value = feature.value.file
  }
  await nextTick()
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const pre = root.value?.querySelector<HTMLElement>('.cb.on pre')
  const lines = [...pre?.querySelectorAll<HTMLElement>('.lit') ?? []]
  const first = lines[0]
  const last = lines.at(-1)
  if (pre && first && last && !phone.value) {
    const top = first.offsetTop
    const bottom = last.offsetTop + last.offsetHeight
    pre.scrollTo({ left: 0, top: bottom - top > pre.clientHeight ? top - 24 : (top + bottom - pre.clientHeight) / 2, behavior })
  } else {
    pre?.scrollTo(0, 0)
  }
  const row = root.value?.querySelector<HTMLElement>('.btns')
  const button = row?.querySelector<HTMLElement>('[aria-pressed=true]')
  if (row && button && row.scrollWidth > row.clientWidth) {
    row.scrollTo({ left: button.offsetLeft - row.offsetLeft - 22, behavior })
  }
}

function tab(id: string) {
  if (id !== file.value) {
    pick('')
    file.value = id
  }
}

const resize = () => phone.value = !!query?.matches
onMounted(() => {
  query = matchMedia('(max-width: 700px)')
  query.addEventListener('change', resize)
  resize()
  js.value = true
  if (phone.value) {
    pick(props.features[0]?.id ?? '')
  }
})
onBeforeUnmount(() => query?.removeEventListener('change', resize))
</script>

<template>
  <div
    ref="root"
    class="focus"
    :class="{ js, full }"
  >
    <div class="pick">
      <div
        class="btns"
        role="group"
        aria-label="Show the lines for"
      >
        <button
          type="button"
          :aria-pressed="!picked"
          @click="pick('')"
        >
          Show everything
        </button>
        <button
          v-for="item in features"
          :key="item.id"
          type="button"
          :aria-pressed="picked === item.id"
          @click="pick(item.id)"
        >
          {{ item.title }}
        </button>
      </div>
      <div
        class="says"
        aria-live="polite"
      >
        <div
          v-for="item in features"
          :key="item.id"
          :class="{ on: picked === item.id }"
        >
          <h3>{{ item.title }}</h3>
          <NightHtml
            as="p"
            :html="item.text"
          />
          <NightLinks
            kind="read"
            :links="[item.link]"
          />
          <div class="crop">
            <NightImage
              v-for="image in item.images"
              :key="image.src"
              v-bind="image"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="panes">
      <div
        class="tabs"
        role="group"
        aria-label="File"
      >
        <button
          v-for="item in files"
          :key="item.id"
          type="button"
          :aria-pressed="file === item.id"
          @click="tab(item.id)"
        >
          <NightFileIcon :file="item.name" />{{ item.name }}
        </button>
      </div>
      <NightCode
        v-for="item in files"
        :key="item.id"
        :class="{ on: file === item.id }"
        :sample="samples[item.name]"
        :path="item.path"
        :lit="lit(item.id)"
      />
      <button
        v-if="js && phone && picked"
        type="button"
        class="fullfile"
        @click="full = !full"
      >
        {{ full ? 'Show only these lines' : 'Show the full file' }}
      </button>
    </div>
  </div>
</template>
