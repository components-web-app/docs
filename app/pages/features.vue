<script setup lang="ts">
// The copy is in content/features.yml.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/features')
useSeoMeta({
  title: page.value.title,
  ogTitle: page.value.title,
  description: page.value.description,
  ogDescription: page.value.description
})
defineOgImage('Docs.satori', {
  title: page.value.title,
  description: page.value.description
})
</script>

<template>
  <div class="night-page features-page">
    <div class="top">
      <NightHtml
        as="h1"
        :html="page.hero.title"
      />
      <p>{{ page.hero.description }}</p>
      <nav
        class="jump"
        aria-label="On this page"
      >
        <a
          v-for="area in page.areas"
          :key="area.id"
          :href="`#${area.id}`"
        >{{ area.title }}</a>
        <a href="#not">{{ page.missing.title }}</a>
      </nav>
    </div>

    <section
      v-for="area in page.areas"
      :id="area.id"
      :key="area.id"
      :aria-labelledby="`${area.id}-h`"
    >
      <div>
        <h2 :id="`${area.id}-h`">
          <em>{{ area.title }}</em>
        </h2>
        <p>{{ area.description }}</p>
      </div>
      <ul>
        <li
          v-for="item in area.items"
          :key="item.title"
        >
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
          <SiteNavLink :link="item.link" />
        </li>
      </ul>
    </section>

    <section
      id="not"
      aria-labelledby="not-h"
    >
      <div>
        <h2 id="not-h">
          {{ page.missing.title }}
        </h2>
        <p>{{ page.missing.description }}</p>
      </div>
      <ul>
        <li
          v-for="item in page.missing.items"
          :key="item.title"
        >
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
        </li>
      </ul>
    </section>

    <div class="end">
      <NightHtml
        as="h2"
        :html="page.closing.title"
      />
      <NightLinks :links="page.closing.links" />
    </div>
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/features.css"></style>
