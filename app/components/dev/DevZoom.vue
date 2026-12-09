<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * After the story, an overview: a small site, file by file. The files are tabs; each shows its code and,
 * beside it, the page it renders with the part that file makes marked. The page template and the
 * product page data show one template making a page for each product. Nothing plays by itself: it
 * starts on the layout.
 */
type ZoomFile = { id: string, path: string, sample: string, part: string, tag: string }
type Product = { name: string, path: string, description: string, banner: string }
const props = defineProps<{
  files: ZoomFile[]
  products: Product[]
  samples: Record<string, CodeSample>
  labels: { files: string, code: string, preview: string, product: string }
}>()

const chosen = ref(props.files[0]?.id ?? '')
const file = computed(() => props.files.find(item => item.id === chosen.value) ?? props.files[0]!)
const onProduct = computed(() => ['template', 'data'].includes(file.value.part))
const which = ref(0)
const product = computed(() => props.products[which.value] ?? props.products[0]!)
const address = computed(() => onProduct.value ? product.value.path : '/shop')

// The tree: folders as plain rows, files as tabs, in the order they're listed
const ROOTS = ['app/app/cwa/', 'api/src/Entity/']
const tree = computed(() => {
  const rows: { name: string, depth: number, file?: ZoomFile }[] = []
  const open: string[] = []
  for (const item of props.files) {
    // The front end's and the back end's own folders are one row each
    const root = ROOTS.find(start => item.path.startsWith(start))
    const parts = root ? [root.slice(0, -1), ...item.path.slice(root.length).split('/')] : item.path.split('/')
    parts.slice(0, -1).forEach((folder, depth) => {
      if (open[depth] !== folder) {
        open.length = depth
        open[depth] = folder
        rows.push({ name: `${folder}/`, depth })
      }
    })
    rows.push({ name: parts.at(-1)!, depth: parts.length - 1, file: item })
  }
  return rows
})

// Arrow keys move between the files, as in any tab list
const list = useTemplateRef<HTMLElement>('list')
function key(event: KeyboardEvent) {
  const ids = props.files.map(item => item.id)
  const at = ids.indexOf(chosen.value)
  const next = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: ids.length - 1 }[event.key]
  if (next === undefined) {
    return
  }
  event.preventDefault()
  chosen.value = ids[(next + ids.length) % ids.length]!
  nextTick(() => list.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus())
}

// The window grows into place the first time it's in view
const root = useTemplateRef<HTMLElement>('root')
const shown = ref(false)
onMounted(() => {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      shown.value = true
      observer.disconnect()
    }
  }, { threshold: 0.2 })
  observer.observe(root.value!)
})
const on = (part: string) => file.value.part === part
</script>

<template>
  <div
    ref="root"
    class="dz"
    :class="{ 'dz-shown': shown }"
  >
    <label class="dz-pick">
      <span>{{ labels.files }}</span>
      <select v-model="chosen">
        <option
          v-for="item in files"
          :key="item.id"
          :value="item.id"
        >{{ item.path.replace(/^(app\/app|api\/src)\//, '') }}</option>
      </select>
    </label>
    <div
      ref="list"
      class="dz-tree"
      role="tablist"
      aria-orientation="vertical"
      :aria-label="labels.files"
      @keydown="key"
    >
      <template
        v-for="(row, index) in tree"
        :key="index"
      >
        <button
          v-if="row.file"
          :id="`dz-tab-${row.file.id}`"
          type="button"
          role="tab"
          class="dz-row dz-file"
          :class="{ 'dz-on': row.file.id === chosen }"
          :style="{ '--d': row.depth }"
          :aria-selected="row.file.id === chosen"
          aria-controls="dz-panel"
          :tabindex="row.file.id === chosen ? 0 : -1"
          @click="chosen = row.file.id"
        >
          <NightFileIcon :file="row.name" />
          <span>{{ row.name }}</span>
        </button>
        <div
          v-else
          class="dz-row dz-folder"
          :style="{ '--d': row.depth }"
          aria-hidden="true"
        >
          <UIcon
            name="i-heroicons-folder-20-solid"
            class="dz-folder-icon"
          />
          <span>{{ row.name }}</span>
        </div>
      </template>
    </div>

    <div
      id="dz-panel"
      class="dz-panel"
      role="tabpanel"
      :aria-labelledby="`dz-tab-${file.id}`"
    >
      <figure class="dz-view">
        <figcaption class="sr-only">
          {{ labels.preview }}: {{ file.tag }}
        </figcaption>
        <div class="dz-bar">
          <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
          <span aria-hidden="true">localhost{{ address }}</span>
          <div
            v-if="onProduct"
            class="dz-products"
            role="group"
            :aria-label="labels.product"
          >
            <button
              v-for="(item, index) in products"
              :key="item.path"
              type="button"
              :aria-pressed="which === index"
              @click="which = index"
            >
              {{ item.name }}
            </button>
          </div>
        </div>
        <div
          class="dz-browser"
          aria-hidden="true"
        >
          <div class="dz-site">
            <header :class="{ 'dz-mark': on('layout') }">
              <b>Cheese &amp; Co</b><small>Shop · Cheeses</small>
              <em
                v-if="on('layout')"
                class="dz-tag"
              >{{ file.tag }}</em>
            </header>
            <main
              v-if="!onProduct"
              class="dz-main"
            >
              <h4>Our cheeses</h4>
              <div
                class="dz-group"
                :class="{ 'dz-mark': on('group') }"
              >
                <em
                  v-if="on('group')"
                  class="dz-tag"
                >{{ file.tag }}</em>
                <p
                  class="dz-sign"
                  :class="{ 'dz-mark': on('sign') || on('tab') }"
                >
                  <em
                    v-if="on('sign')"
                    class="dz-tag"
                  >{{ file.tag }}</em>
                  <span :class="{ 'dz-mark': on('text') }">Fresh brie today<em
                    v-if="on('text')"
                    class="dz-tag"
                  >{{ file.tag }}</em></span>
                </p>
              </div>
              <div
                v-if="on('tab')"
                class="dz-manager dz-mark"
              >
                <em class="dz-tag">{{ file.tag }}</em>
                <span class="dz-tabs"><b>Text</b><span>Order</span><span>Publish</span></span>
                <label>Text <span>Fresh brie today</span></label>
              </div>
            </main>
            <Transition
              v-else
              name="dz-swap"
              mode="out-in"
            >
              <main
                :key="product.path"
                class="dz-main"
                :class="{ 'dz-mark': on('template') }"
              >
                <em
                  v-if="on('template')"
                  class="dz-tag"
                >{{ file.tag }}</em>
                <h4 :class="{ 'dz-mark': on('data') }">
                  {{ product.name }}<em
                    v-if="on('data')"
                    class="dz-tag"
                  >{{ file.tag }}</em>
                </h4>
                <p
                  class="dz-body"
                  :class="{ 'dz-mark': on('data') }"
                >
                  {{ product.description }}
                </p>
                <div class="dz-group">
                  <p
                    class="dz-sign"
                    :class="{ 'dz-mark': on('data') }"
                  >
                    {{ product.banner }}
                  </p>
                </div>
              </main>
            </Transition>
            <footer :class="{ 'dz-mark': on('layout') }">
              Open every day
            </footer>
          </div>
        </div>
      </figure>

      <Transition
        name="dz-swap"
        mode="out-in"
      >
        <NightCode
          :key="file.id"
          class="dz-code"
          :sample="samples[file.sample]"
          :path="file.path"
          short
        />
      </Transition>
    </div>
  </div>
</template>
