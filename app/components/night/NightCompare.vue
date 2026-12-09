<script setup lang="ts">
// CWA beside one other product, chosen in the right-hand column's heading. Rows and products come from utils/comparison.ts.
// With `hash`, #with-<id> picks the product on load, and a new choice replaces the hash without a history entry.
// `compact`: marks only, no choosing; the product changes by itself every few seconds while in view, not while
// the pointer or focus is on it, and stays on `first` for visitors who ask for less motion.
const props = withDefaults(defineProps<{
  products: string[]
  rows: string[]
  first: string
  caption?: string
  /** Use each row's short label */
  short?: boolean
  hash?: boolean
  compact?: boolean
  /** Compact only: what the card shows, read out instead of the changing table, and its pause button */
  labels?: { description: string, pause: string, play: string }
}>(), { caption: '', short: false, hash: false, compact: false, labels: () => ({ description: '', pause: 'Pause', play: 'Play' }) })

const uid = useId()
const cwa = COMPARISON_PRODUCTS.find(product => product.id === 'cwa')!
const others = computed(() => props.products.map(id => COMPARISON_PRODUCTS.find(product => product.id === id)!).filter(Boolean))
const lines = computed(() => props.rows.map(id => COMPARISON_ROWS.find(row => row.id === id)!).filter(row => row && row.cells.cwa?.value !== 'text'))
const pricing = COMPARISON_ROWS.find(row => row.id === 'pricing')

const picked = ref(props.first)
const product = computed(() => others.value.find(item => item.id === picked.value) ?? others.value[0]!)
const mark = (cell?: ComparisonCell) => COMPARISON_MARKS[cell?.value ?? 'unknown']
const root = useTemplateRef('root')

function choose() {
  if (props.hash) {
    history.replaceState(history.state, '', `#with-${picked.value}`)
  }
}
function fromHash(scroll: boolean) {
  const id = location.hash.match(/^#with-(.+)$/)?.[1]
  if (id && others.value.some(item => item.id === id)) {
    picked.value = id
    if (scroll) {
      nextTick(() => root.value?.scrollIntoView({ behavior: prefersStill() ? 'auto' : 'smooth' }))
    }
  }
}
const onHash = () => fromHash(true)

// The compact card's cycle
const EVERY = 2800
const visible = ref(false)
const over = ref(false)
const stopped = ref(false)
const still = ref(false)
const playing = computed(() => props.compact && visible.value && !over.value && !stopped.value && !still.value)
let timer: ReturnType<typeof setInterval> | undefined
watch(playing, (on) => {
  clearInterval(timer)
  if (on) {
    timer = setInterval(() => {
      const at = others.value.findIndex(item => item.id === picked.value)
      picked.value = others.value[(at + 1) % others.value.length]!.id
    }, EVERY)
  }
})
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (props.hash) {
    fromHash(true)
    window.addEventListener('hashchange', onHash)
  }
  if (props.compact) {
    still.value = prefersStill()
    observer = new IntersectionObserver(([entry]) => {
      visible.value = !!entry?.isIntersecting
    }, { threshold: 0.25 })
    observer.observe(root.value!)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', onHash)
  clearInterval(timer)
  observer?.disconnect()
})
</script>

<template>
  <div
    v-if="compact"
    ref="root"
    class="nc nc-compact"
    @pointerenter="over = true"
    @pointerleave="over = false"
    @focusin="over = !($event.target as HTMLElement).closest('.nc-pause')"
    @focusout="over = false"
  >
    <p class="sr-only">
      {{ labels.description }}
    </p>
    <table aria-hidden="true">
      <thead>
        <tr>
          <th />
          <th class="nc-cwa">
            {{ cwa.name }}
          </th>
          <th>
            <Transition
              name="nc-fade"
              mode="out-in"
            >
              <span :key="product.id">{{ product.name }}</span>
            </Transition>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in lines"
          :key="row.id"
        >
          <th>{{ short ? row.short ?? row.label : row.label }}</th>
          <td class="nc-cwa">
            <b :class="`v-${row.cells.cwa?.value ?? 'unknown'}`">{{ mark(row.cells.cwa) }}</b>
          </td>
          <td>
            <Transition
              name="nc-fade"
              mode="out-in"
            >
              <b
                :key="product.id"
                :class="`v-${row.cells[product.id]?.value ?? 'unknown'}`"
              >{{ mark(row.cells[product.id]) }}</b>
            </Transition>
          </td>
        </tr>
      </tbody>
    </table>
    <button
      v-if="!still"
      type="button"
      class="nc-pause"
      :aria-label="stopped ? labels.play : labels.pause"
      @click="stopped = !stopped"
    >
      <UIcon :name="stopped ? 'i-heroicons-play-20-solid' : 'i-heroicons-pause-20-solid'" />
    </button>
  </div>
  <div
    v-else
    :id="hash ? 'with' : undefined"
    ref="root"
    class="nc"
  >
    <template v-if="hash">
      <span
        v-for="item in others"
        :id="`with-${item.id}`"
        :key="item.id"
        class="nc-anchor"
      />
    </template>
    <table>
      <caption v-if="caption">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            <span class="vh">What</span>
          </th>
          <th
            scope="col"
            class="nc-cwa"
          >
            {{ cwa.name }}
          </th>
          <th
            scope="col"
            class="nc-other"
          >
            <label
              :for="`${uid}-with`"
              class="nc-label"
            >Compare CWA with</label>
            <span class="nc-select">
              <select
                :id="`${uid}-with`"
                v-model="picked"
                @change="choose"
              >
                <option
                  v-for="item in others"
                  :key="item.id"
                  :value="item.id"
                >
                  {{ item.name }}
                </option>
              </select>
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in lines"
          :key="row.id"
        >
          <th scope="row">
            {{ short ? row.short ?? row.label : row.label }}
          </th>
          <td
            v-for="side in [cwa, product]"
            :key="side.id"
            :class="{ 'nc-cwa': side.id === 'cwa' }"
          >
            <b :class="`v-${row.cells[side.id]?.value ?? 'unknown'}`">{{ mark(row.cells[side.id]) }}</b>
            <span v-if="row.cells[side.id]?.note">{{ row.cells[side.id]?.note }}</span>
          </td>
        </tr>
      </tbody>
    </table>
    <div
      class="nc-after"
      aria-live="polite"
    >
      <p v-if="pricing?.cells[product.id]">
        <b>{{ pricing.label }}, {{ product.name }}:</b> {{ pricing.cells[product.id]!.note }}
      </p>
      <p class="srcs">
        Where {{ product.name }}’s cells came from, checked {{ product.asOf ?? COMPARISON_AS_OF }}:
        <template
          v-for="(source, index) in product.sources"
          :key="source.url"
        >
          <a :href="source.url">{{ source.label }}</a>{{ index < product.sources.length - 1 ? ', ' : '.' }}
        </template>
      </p>
    </div>
  </div>
</template>

<style src="~/assets/css/night/night-compare.css"></style>
