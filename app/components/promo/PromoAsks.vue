<script setup lang="ts">
// Questions and their answers, all open, in two columns. `text` may hold links and <code>.
defineProps<{ items: { title: string, text: string }[] }>()
</script>

<template>
  <dl class="asks">
    <div
      v-for="item in items"
      :key="item.title"
    >
      <dt>{{ item.title }}</dt>
      <NightHtml
        as="dd"
        :html="item.text"
      />
    </div>
  </dl>
</template>
