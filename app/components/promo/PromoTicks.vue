<script setup lang="ts">
// A checklist: a teal tick, a bold label and one line each, with an optional docs link. Its styles are in agencies.css.
defineProps<{
  items: { title: string, text: string, link?: { label: string, to: string } }[]
}>()
</script>

<template>
  <ul class="tick-list">
    <li
      v-for="item in items"
      :key="item.title"
    >
      <UIcon
        name="i-heroicons-check-circle"
        class="tick-icon"
      />
      <div>
        <b>{{ item.title }}</b>
        <p>{{ item.text }}</p>
        <NuxtLink
          v-if="item.link"
          class="tick-link"
          :to="item.link.to"
        >
          {{ item.link.label }}
        </NuxtLink>
      </div>
    </li>
  </ul>
</template>
