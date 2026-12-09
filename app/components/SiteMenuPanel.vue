<script setup lang="ts">
import type { HeaderMenu, MenuGroup } from '~/utils/site'

/*
 * A header menu's links in groups, each under a small heading. In the phone menu every group
 * has a heading: the menu's name for the first, its own for the rest.
 */
const props = defineProps<{ menu: HeaderMenu, phone?: boolean }>()
const heading = (group: MenuGroup, index: number) => props.phone && index === 0 ? props.menu.label : group.heading
</script>

<template>
  <div
    class="menu-panel"
    :class="`menu-${menu.id}`"
  >
    <div
      v-for="(group, index) in menu.groups"
      :key="index"
      class="menu-group"
      role="group"
      :aria-label="heading(group, index) ?? menu.label"
    >
      <b
        v-if="heading(group, index)"
        aria-hidden="true"
      >{{ heading(group, index) }}</b>
      <div class="menu-items">
        <SiteMenuItem
          v-for="item in group.items"
          :key="item.to"
          :item="item"
        />
      </div>
    </div>
  </div>
</template>
