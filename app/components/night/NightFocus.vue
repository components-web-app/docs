<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// Pick a feature and its lines light up in the code. Without JavaScript every file and every
// explanation is shown.
type Feature = { id: string, title: string, lines: Record<string, string>, text: string, link: { label: string, to: string }, images: { src: string, width: number, height: number, alt: string, caption?: string }[] }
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
// `lines` gives each file's lines, like `3 4 8-12`
const lit = (id?: string) => feature.value?.lines[id ?? '']?.split(' ').flatMap((part) => {
  const [from = 0, to = from] = part.split('-').map(Number)
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
})
const plain = (item: Feature) => item.images.filter(image => !image.caption)
const looks = (item: Feature) => item.images.filter(image => image.caption)

// Scrolls the code and the row of buttons, never the page
const behavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
async function open(id?: string) {
  file.value = id
  full.value = false
  await nextTick()
  const pre = root.value?.querySelector<HTMLElement>('.cb.on pre')
  const lines = [...pre?.querySelectorAll<HTMLElement>('.lit') ?? []]
  const first = lines[0]
  const last = lines.at(-1)
  if (pre && first && last && !phone.value) {
    const top = first.offsetTop
    const bottom = last.offsetTop + last.offsetHeight
    pre.scrollTo({ left: 0, top: bottom - top > pre.clientHeight ? top - 24 : (top + bottom - pre.clientHeight) / 2, behavior: behavior() })
  } else {
    pre?.scrollTo(0, 0)
  }
}

async function pick(id: string) {
  picked.value = id
  await open(id && !lit(file.value) ? Object.keys(feature.value?.lines ?? {})[0] : file.value)
  const row = root.value?.querySelector<HTMLElement>('.btns')
  const button = row?.querySelector<HTMLElement>('[aria-pressed=true]')
  if (row && button && row.scrollWidth > row.clientWidth) {
    row.scrollTo({ left: button.offsetLeft - row.offsetLeft - 22, behavior: behavior() })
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
              v-for="image in plain(item)"
              :key="image.src"
              v-bind="image"
            />
            <div
              v-if="looks(item).length"
              class="looks"
            >
              <figure
                v-for="{ caption, ...image } in looks(item)"
                :key="image.src"
              >
                <NightImage v-bind="image" />
                <figcaption>{{ caption }}</figcaption>
              </figure>
            </div>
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
          @click="open(item.id)"
        >
          <NightFileIcon :file="item.name" />{{ item.name }}<span
            v-if="lit(item.id)"
            class="dot"
          ><span class="sr">has lit lines</span></span>
        </button>
      </div>
      <p
        class="none"
        role="status"
      >
        {{ picked && !lit(file) ? 'Nothing needed here' : '' }}
      </p>
      <NightCode
        v-for="item in files"
        :key="item.id"
        :class="{ on: file === item.id, picked, empty: picked && !lit(item.id) }"
        :sample="samples[item.name]"
        :path="item.path"
        :lit="lit(item.id)"
      />
      <button
        v-if="js && phone && picked && !(file === 'css' && lit(file))"
        type="button"
        class="fullfile"
        @click="full = !full"
      >
        {{ full ? (lit(file) ? 'Show only these lines' : 'Hide the file') : 'Show the full file' }}
      </button>
    </div>
  </div>
</template>
