<script setup lang="ts">
import { withBase } from 'ufo'
import type { CodeSample } from '#shared/code-samples'

/*
 * After the story, an overview: a small site, file by file. The files are tabs; each shows its code and,
 * above it, the page it renders with the part that file makes marked. /cheeses is an ordinary page, made by
 * PrimaryPage.vue, with its sign and a card for each cheese; each product's page comes from the product
 * template and that product's data. The page's links and cards work, and the tree follows. It's drawn to
 * look like the recorded site. Nothing plays by itself: it starts on the layout.
 */
type ZoomFile = { id: string, path: string, sample: string, part: string, tag: string }
type Product = { name: string, path: string, description: string, card: string, image: string, banner: string }
type Shop = { path: string, title: string, intro: string, sign: string, nav: string }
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
    intro: 'Fresh from Georgia each week, and cut to order.',
    sign: 'Cheese, cut to order',
    nav: 'Cheeses'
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

// A file from the tree: the product template and its data open the first product's page; every other file, /cheeses
function pick(id: string) {
  chosen.value = id
  view.value = ['template', 'data'].includes(partOf(id) ?? '') ? 0 : 'shop'
}
// A product's picture, under the site's base URL
const { baseURL } = useRuntimeConfig().app
const picture = (item: Product) => withBase(item.image, baseURL)
// A link in the page opens it and the template that makes it: /cheeses its own, a product the product
// template (or its data, if that's the file open)
function go(to: 'shop' | number) {
  view.value = to
  if (to === 'shop') {
    chosen.value = idOf('static') ?? chosen.value
  } else if (file.value.part !== 'data') {
    chosen.value = idOf('template') ?? chosen.value
  }
}

// On phones the files are a menu: a short side marker, then the path inside that side's own folder
function optionLabel(path: string) {
  const side = path.startsWith('api/') ? 'API' : 'Front end'
  return `${side} · ${path.replace(/^(app\/app\/cwa|api\/src)\//, '')}`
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
// The header's links, as I Like Cheese's layout has them: /cheeses and the first product, each marked on its own
// page. Every product is linked from /cheeses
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
        >{{ optionLabel(item.path) }}</option>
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
              <b>I Like Cheese</b>
              <nav
                class="dz-nav"
                :class="{ 'dz-mark': on('nav') }"
                aria-label="I Like Cheese"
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
                :class="{ 'dz-mark': on('static') }"
              >
                <em
                  v-if="on('static')"
                  class="dz-tag"
                  aria-hidden="true"
                >{{ file.tag }}</em>
                <h4>{{ shop.title }}</h4>
                <p class="dz-intro">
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
                <ul class="dz-group dz-cards">
                  <li
                    v-for="(item, index) in products"
                    :key="item.path"
                  >
                    <button
                      type="button"
                      class="dz-card"
                      @click="go(index)"
                    >
                      <img
                        :src="picture(item)"
                        alt=""
                        width="240"
                        height="180"
                        loading="lazy"
                      >
                      <b>{{ item.name }}</b>
                      <span>{{ item.card }}</span>
                    </button>
                  </li>
                </ul>
              </main>
              <main
                v-else
                :key="product.path"
                class="dz-main dz-product"
                :class="{ 'dz-mark': on('template') }"
              >
                <em
                  v-if="on('template')"
                  class="dz-tag"
                  aria-hidden="true"
                >{{ file.tag }}</em>
                <div
                  class="dz-group dz-photo"
                  :class="{ 'dz-mark': on('data') }"
                >
                  <img
                    :src="picture(product)"
                    alt=""
                    width="240"
                    height="180"
                  >
                </div>
                <div class="dz-info">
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
                </div>
              </main>
            </Transition>
            <footer :class="{ 'dz-mark': on('layout') }">
              Open every day
            </footer>
          </div>
          <!-- The manager bar, across the bottom of the window as edit mode shows it -->
          <div
            v-if="on('tab')"
            class="dz-manager dz-mark"
            aria-hidden="true"
          >
            <em class="dz-tag">{{ file.tag }}</em>
            <span class="dz-tabs"><b>Text</b><span>Styles</span><span>Order</span><span>Publish</span><span>Info</span></span>
            <label>Text <span>{{ shop.sign }}</span></label>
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
