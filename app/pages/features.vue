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
const area = (id: string) => page.value.areas.find((item: { id: string }) => item.id === id)
</script>

<template>
  <div class="night-page promo tall-clips">
    <section class="ftop">
      <div class="wrap">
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
            v-for="group in page.groups"
            :key="group.id"
            :href="`#${group.id}`"
          >{{ group.title }}</a>
        </nav>
      </div>
    </section>

    <section
      v-for="group in page.groups"
      :id="group.id"
      :key="group.id"
      class="grp"
      :aria-labelledby="`${group.id}-h`"
    >
      <div class="wrap">
        <div
          class="ghead"
          :class="{ bare: !group.clip && !group.image }"
        >
          <div>
            <h2 :id="`${group.id}-h`">
              {{ group.title }}
            </h2>
            <p>{{ group.description }}</p>
          </div>
          <PromoClip
            v-if="group.clip"
            v-bind="group.clip"
          />
          <PromoImg
            v-else-if="group.image"
            class="dialog"
            :src="group.image.src"
            :alt="group.image.alt"
            :width="1440"
            :height="768"
          />
        </div>
        <div
          v-for="id in group.areas"
          :key="id"
          class="sub"
        >
          <h3>{{ area(id).title }}</h3>
          <PromoFold :label="`Show all ${area(id).items.length}`">
            <ul class="fl">
              <li
                v-for="item in area(id).items"
                :key="item.title"
              >
                <h4>{{ item.title }}</h4>
                <p>{{ item.text }}</p>
                <SiteNavLink :link="item.link" />
              </li>
            </ul>
          </PromoFold>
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
        </div>
        <div class="act">
          <NightLinks :links="page.closing.links" />
        </div>
      </div>
    </section>
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>
