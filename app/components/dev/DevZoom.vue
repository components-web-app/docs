<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * After the story, an overview: a small site, file by file. The files are tabs; each shows its code and,
 * above it, the page it renders with the part that file makes marked. The page's links work: a product
 * opens its page, made from the same template and that product's data, and the tree follows. Nothing
 * plays by itself: it starts on the layout.
 */
type ZoomFile = { id: string, path: string, sample: string, part: string, tag: string }
type Product = { name: string, path: string, description: string, banner: string }
type Shop = { path: string, title: string, intro: string, sign: string, nav: string, back: string }
const props = withDefaults(defineProps<{
  files: ZoomFile[]
  products: Product[]
  samples: Record<string, CodeSample>
  labels: { files: string, code: string, preview: string, product?: string }
  shop?: Shop
}>(), {
  shop: () => ({
    path: '/cheeses',
    title: 'Our cheeses',
    intro: 'Cut to order, from Georgia and beyond.',
    sign: 'Cheese, cut to order',
    nav: 'Cheeses',
    back: '← Our cheeses'
  })
})

const chosen = ref(props.files[0]?.id ?? '')
const file = computed(() => props.files.find(item => item.id === chosen.value) ?? props.files[0]!)
const partOf = (id: string) => props.files.find(item => item.id === id)?.part
const idOf = (part: string) => props.files.find(item => item.part === part)?.id
// The page in the little browser: the shop's page, or a product's (its index)
const view = ref<'shop' | number>('shop')
const product = computed(() => typeof view.value === 'number' ? props.products[view.value] : undefined)
const address = computed(() => product.value?.path ?? props.shop.path)

// A file from the tree: the product page data opens the first product; every other file, the shop's page
function pick(id: string) {
  chosen.value = id
  view.value = partOf(id) === 'data' ? 0 : 'shop'
}
// A link in the page: a product opens its page and its data's file; the shop's page goes back to its template
function go(to: 'shop' | number) {
  view.value = to
  if (to !== 'shop') {
    chosen.value = idOf('data') ?? chosen.value
  } else if (file.value.part === 'data') {
    chosen.value = idOf('template') ?? chosen.value
  }
}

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
  pick(ids[(next + ids.length) % ids.length]!)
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
// The header's links: the shop's page and the first product, each marked on its own page
const nav = computed(() => [
  { label: props.shop.nav, to: 'shop' as const, path: props.shop.path },
  ...props.products.slice(0, 1).map((item, index) => ({ label: item.name, to: index, path: item.path }))
])
</script>

<template>
  <div
    ref="root"
    class="dz"
    :class="{ 'dz-shown': shown }"
  >
    <label class="dz-pick">
      <span>{{ labels.files }}</span>
      <select
        :value="chosen"
        @change="pick(($event.target as HTMLSelectElement).value)"
      >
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
          @click="pick(row.file.id)"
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
        <figcaption
          class="sr-only"
          aria-live="polite"
        >
          {{ labels.preview }}: localhost{{ address }}. {{ file.tag }}
        </figcaption>
        <div
          class="dz-bar"
          aria-hidden="true"
        >
          <i /><i /><i />
          <span>localhost{{ address }}</span>
        </div>
        <div class="dz-browser">
          <div class="dz-site">
            <header :class="{ 'dz-mark': on('layout') }">
              <b>Cheese &amp; Co</b>
              <nav
                class="dz-nav"
                :class="{ 'dz-mark': on('nav') }"
                aria-label="Cheese & Co"
              >
                <button
                  v-for="link in nav"
                  :key="link.path"
                  type="button"
                  class="dz-link"
                  :data-active="link.path === address || undefined"
                  :aria-current="link.path === address ? 'page' : undefined"
                  @click="go(link.to)"
                >
                  {{ link.label }}
                </button>
              </nav>
              <em
                v-if="on('layout') || on('nav')"
                class="dz-tag"
                aria-hidden="true"
              >{{ file.tag }}</em>
            </header>
            <Transition
              name="dz-swap"
              mode="out-in"
            >
              <main
                v-if="!product"
                key="shop"
                class="dz-main"
                :class="{ 'dz-mark': on('template') }"
              >
                <em
                  v-if="on('template')"
                  class="dz-tag"
                  aria-hidden="true"
                >{{ file.tag }}</em>
                <h4>{{ shop.title }}</h4>
                <p class="dz-body">
                  {{ shop.intro }}
                </p>
                <div class="dz-group">
                  <p
                    class="dz-sign"
                    :class="{ 'dz-mark': on('sign') || on('tab') }"
                  >
                    <em
                      v-if="on('sign')"
                      class="dz-tag"
                      aria-hidden="true"
                    >{{ file.tag }}</em>
                    <span :class="{ 'dz-mark': on('text') }">{{ shop.sign }}<em
                      v-if="on('text')"
                      class="dz-tag"
                      aria-hidden="true"
                    >{{ file.tag }}</em></span>
                  </p>
                </div>
                <div
                  v-if="on('tab')"
                  class="dz-manager dz-mark"
                  aria-hidden="true"
                >
                  <em class="dz-tag">{{ file.tag }}</em>
                  <span class="dz-tabs"><b>Text</b><span>Order</span><span>Publish</span></span>
                  <label>Text <span>{{ shop.sign }}</span></label>
                </div>
                <ul
                  class="dz-links"
                  :class="{ 'dz-mark': on('nav') }"
                >
                  <li
                    v-for="(item, index) in products"
                    :key="item.path"
                  >
                    <button
                      type="button"
                      class="dz-link"
                      @click="go(index)"
                    >
                      {{ item.name }} <span aria-hidden="true">→</span>
                    </button>
                  </li>
                </ul>
              </main>
              <main
                v-else
                :key="product.path"
                class="dz-main"
                :class="{ 'dz-mark': on('template') }"
              >
                <em
                  v-if="on('template')"
                  class="dz-tag"
                  aria-hidden="true"
                >{{ file.tag }}</em>
                <h4 :class="{ 'dz-mark': on('data') }">
                  {{ product.name }}<em
                    v-if="on('data')"
                    class="dz-tag"
                    aria-hidden="true"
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
                <ul class="dz-links">
                  <li>
                    <button
                      type="button"
                      class="dz-link"
                      @click="go('shop')"
                    >
                      {{ shop.back }}
                    </button>
                  </li>
                </ul>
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
          fold
        />
      </Transition>
    </div>
  </div>
</template>
