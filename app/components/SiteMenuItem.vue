<script setup lang="ts">
import type { MenuItem } from '~/utils/site'

// One link in the header's menus: an icon, the page's name and one line about it
defineProps<{ item: MenuItem }>()
</script>

<template>
  <NuxtLink
    class="menu-item"
    :to="linkTo(item.to)"
    :target="item.target"
  >
    <span
      class="tile"
      aria-hidden="true"
    ><UIcon :name="item.icon" /></span>
    <span class="words">
      <strong>{{ item.label }}</strong>
      <small>{{ item.note }}</small>
    </span>
  </NuxtLink>
</template>
