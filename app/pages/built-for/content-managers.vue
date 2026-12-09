<script setup lang="ts">
// The copy is in content/built-for/content-managers.yml.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/built-for/content-managers')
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
  <div class="night-page promo tall-clips">
    <section class="top">
      <div class="wrap">
        <div class="say">
          <NightHtml
            as="h1"
            :html="page.hero.title"
          />
          <p>{{ page.hero.description }}</p>
        </div>
        <div class="act">
          <NightLinks :links="page.hero.links" />
          <p class="small">
            {{ page.hero.small }}
          </p>
        </div>
        <PromoClip v-bind="page.hero.clip" />
      </div>
    </section>

    <PromoFeat
      v-for="feature in page.sections"
      :key="feature.title"
      :feature="feature"
    />

    <section class="plain">
      <div class="wrap">
        <div class="head">
          <h2>{{ page.costs.title }}</h2>
          <p>{{ page.costs.text }}</p>
        </div>
        <ul class="lines">
          <NightHtml
            v-for="line in page.costs.items"
            :key="line"
            as="li"
            :html="line"
          />
        </ul>
      </div>
    </section>

    <section class="ref">
      <div class="wrap">
        <div class="pair">
          <h2>{{ page.questions.title }}</h2>
          <PromoAsks :items="page.questions.items" />
        </div>
      </div>
    </section>

    <section class="end">
      <div class="wrap">
        <div>
          <NightHtml
            as="h2"
            :html="page.closing.title"
          />
          <p>{{ page.closing.text }}</p>
        </div>
        <div class="act">
          <NightLinks :links="page.closing.links" />
          <NightHtml
            as="p"
            class="small"
            :html="page.closing.small"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>
