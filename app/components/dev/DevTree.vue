<script setup lang="ts">
/*
 * A file tree, with a label and logos above it when `head` is given. Rows marked `at` appear once that
 * file is made, and are lit when `lit` names them; other `lit` rows are CWA's parts.
 */
const props = defineProps<{
  rows: TreeRow[]
  made?: { vue?: boolean, php?: boolean }
  lit?: ('vue' | 'php')[]
  head?: { label: string, logos: string[] }
}>()
const { baseURL } = useRuntimeConfig().app
const NAMES: Record<string, string> = { 'symfony': 'Symfony', 'api-platform': 'API Platform', 'nuxt': 'Nuxt' }
const shown = computed(() => props.rows.filter(row => !row.at || props.made?.[row.at]))
const isLit = (row: TreeRow) => row.at ? !!props.lit?.includes(row.at) && row.lit : row.lit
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
    <ul class="ds-tree">
      <li
        v-for="(row, index) in shown"
        :key="`${row.name}${index}`"
        :class="{ 'ds-lit': isLit(row), 'ds-dim': row.dim, 'ds-ghost': row.ghost, 'ds-new': !!row.at }"
        :style="{ '--d': row.depth }"
      >
        <UIcon
          :name="row.name.endsWith('/') ? 'i-heroicons-folder-20-solid' : 'i-heroicons-document-20-solid'"
          class="ds-tree-icon"
        />
        <span>{{ row.name }}</span>
      </li>
    </ul>
  </div>
</template>
