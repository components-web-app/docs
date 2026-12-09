<script setup lang="ts">
import type { ExtensionItem } from '~/composables/useExtensions'

// One theme or extension on the overview. The whole card is its one link, to the item's own page.
defineProps<{ item: ExtensionItem }>()
</script>

<template>
  <li class="ext-card">
    <ExtShot
      v-if="item.type === 'Theme'"
      :shot="item.shots[0]"
      :name="item.name"
    />
    <div class="ext-card-body">
      <span class="ext-card-kind">{{ item.type }}<ExtBadge
        v-if="item.status"
        :label="item.status"
      /></span>
      <h4>
        <NuxtLink :to="`${EXTENSIONS_PATH}/${item.slug}`">
          {{ item.name }}
        </NuxtLink>
      </h4>
      <p>{{ item.text }}</p>
    </div>
  </li>
</template>

<style scoped>
.ext-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--cwa-line);
  background: var(--cwa-panel);
  transition: border-color .15s;
}
.ext-card:hover {
  border-color: var(--cwa-line-bold);
}
.ext-card .ext-shot {
  border-width: 0 0 1px;
}
.ext-card-body {
  padding: 28px 32px 32px;
}
.ext-card-kind {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--cwa-muted);
}
h4 {
  margin-top: 6px;
  font-size: 24px;
  line-height: 1.3;
}
h4 a {
  color: var(--cwa-text);
  text-decoration: none;
}
/* The link covers the card */
h4 a::after {
  content: "";
  position: absolute;
  inset: 0;
}
h4 a:focus-visible {
  outline: none;
}
.ext-card:has(a:focus-visible) {
  outline: 3px solid var(--cwa-focus);
  outline-offset: 3px;
}
.ext-card:hover h4 a {
  color: var(--cwa-teal);
}
p {
  margin-top: 8px;
  font-size: 17px;
  line-height: 1.5;
}
@media (max-width: 700px) {
  .ext-card-body {
    padding: 20px 24px 24px;
  }
  h4 {
    font-size: 21px;
  }
}
</style>
