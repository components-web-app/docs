<script setup lang="ts">
// Questions that open one at a time. `text` may hold links and <code>.
defineProps<{ items: { title: string, text: string, links?: { label: string, to: string }[] }[] }>()
</script>

<template>
  <div class="asks">
    <details
      v-for="item in items"
      :key="item.title"
    >
      <summary><h3>{{ item.title }}</h3></summary>
      <div>
        <NightHtml
          as="p"
          :html="item.text"
        />
        <PromoDocs :links="item.links" />
      </div>
    </details>
  </div>
</template>
