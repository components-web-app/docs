<script setup lang="ts">
/*
 * A file tree, with a label and logos above it when `head` is given. Rows marked `at` appear once that
 * file is made, and are lit when `lit` names them; other `lit` rows are CWA's parts. Folders that open
 * ease their new rows in, one after another; rows that go ease out.
 */
const props = defineProps<{
  rows: TreeRow[]
  made?: { vue?: boolean, php?: boolean }
  lit?: ('vue' | 'php')[]
  head?: { label: string, logos: string[] }
}>()
const { baseURL } = useRuntimeConfig().app
const NAMES: Record<string, string> = { 'symfony': 'Symfony', 'api-platform': 'API Platform', 'nuxt': 'Nuxt' }
const isLit = (row: TreeRow) => row.at ? !!props.lit?.includes(row.at) && row.lit : row.lit

// Each row keyed by its path, so a row that stays is the same element
const shown = computed(() => {
  const path: string[] = []
  const rows = props.rows.filter(row => (!row.at || props.made?.[row.at]) && !(row.until && props.made?.[row.until]))
  return rows.map((row, index) => {
    path.length = row.depth
    path.push(row.name)
    const next = rows[index + 1]
    return { row, key: path.join(''), open: row.name.endsWith('/') && !!next && next.depth > row.depth }
  })
})
// New rows come in 30ms apart, in order
const before = ref(new Set<string>())
const delays = computed(() => {
  const delay = new Map<string, number>()
  let count = 0
  for (const { key } of shown.value) {
    if (!before.value.has(key)) {
      delay.set(key, count++ * 30)
    }
  }
  return delay
})
// Rows that go leave the other way: the last first
const leaving = new Map<string, number>()
watch(shown, (now, then) => {
  before.value = new Set(then?.map(({ key }) => key))
  const kept = new Set(now.map(({ key }) => key))
  const gone = (then ?? []).filter(({ key }) => !kept.has(key)).reverse()
  leaving.clear()
  gone.forEach(({ key }, index) => leaving.set(key, index * 30))
}, { immediate: true, flush: 'pre' })
function leave(element: Element) {
  const html = element as HTMLElement
  html.style.setProperty('--delay', `${leaving.get(html.dataset.key!) ?? 0}ms`)
}
</script>

<template>
  <div class="ds-tree-box">
    <div
      v-if="head"
      class="ds-tree-head"
    >
      <span>{{ head.label }}</span>
      <img
        v-for="id in head.logos"
        :key="id"
        :src="`${baseURL}images/logos/logo-${id}.svg`"
        :alt="NAMES[id]"
      >
    </div>
    <TransitionGroup
      tag="ul"
      name="ds-row"
      class="ds-tree"
      @before-leave="leave"
    >
      <li
        v-for="{ row, key, open } in shown"
        :key="key"
        :data-key="key"
        :class="{ 'ds-lit': isLit(row), 'ds-dim': row.dim, 'ds-ghost': row.ghost, 'ds-new': !!row.at }"
        :style="{ '--d': row.depth, '--delay': `${delays.get(key) ?? 0}ms` }"
      >
        <div class="ds-tree-row">
          <svg
            class="ds-chevron"
            :class="{ 'ds-open': open, 'ds-none': !row.name.endsWith('/') }"
            viewBox="0 0 10 10"
            width="10"
            height="10"
          ><path
            d="M3.5 2 6.5 5 3.5 8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          /></svg>
          <UIcon
            :name="row.name.endsWith('/') ? 'i-heroicons-folder-20-solid' : 'i-heroicons-document-20-solid'"
            class="ds-tree-icon"
          />
          <span>{{ row.name }}</span>
        </div>
      </li>
    </TransitionGroup>
  </div>
</template>
