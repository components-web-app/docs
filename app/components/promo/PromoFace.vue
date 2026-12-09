<script setup lang="ts">
// One contributor. A component of its own because vue-tsc loses a v-for's variables inside a link bound to them.
defineProps<{ person: { username: string, link: string, image?: string } }>()
</script>

<template>
  <li>
    <a
      :href="person.link"
      :title="person.username"
    >
      <NuxtImg
        v-if="person.image"
        :src="person.image"
        width="64"
        height="64"
        densities="x1 x2"
        format="webp"
        :alt="person.username"
        loading="lazy"
      />
      <span
        v-else
        class="vh"
      >{{ person.username }}</span>
    </a>
  </li>
</template>
