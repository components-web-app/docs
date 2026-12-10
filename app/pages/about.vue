<script setup lang="ts">
// Who's behind CWA. The words are in content/about.yml: Daniel's story, then what Silverback Web Apps does.
import '~/assets/css/night/all'

definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/about')
// Talk to us goes to the contact form on /support when the site has one, else it emails us
const { toForm } = useContactLinks()
const heroLinks = computed(() => toForm(page.value.hero.links))
const closingLinks = computed(() => toForm(page.value.closing.links))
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
  <div class="night-page promo about">
    <NightTop>
      <div class="say">
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <p>{{ page.hero.description }}</p>
      </div>
      <div class="act">
        <NightLinks :links="heroLinks" />
      </div>
    </NightTop>

    <section class="story">
      <div class="wrap">
        <NightHtml
          as="h2"
          :html="page.story.title"
        />
        <div class="story-text">
          <p
            v-for="paragraph in page.story.paragraphs"
            :key="paragraph"
          >
            {{ paragraph }}
          </p>
        </div>
      </div>
    </section>

    <section
      v-for="section in page.sections"
      :id="section.id"
      :key="section.id"
      class="asked"
    >
      <div class="wrap">
        <div>
          <NightHtml
            as="h2"
            :html="section.title"
          />
          <p class="lead">
            {{ section.description }}
          </p>
        </div>
        <div v-if="section.items">
          <ul class="cards">
            <li
              v-for="item in section.items"
              :key="item.title"
            >
              <UIcon
                :name="item.icon"
                class="card-icon"
              />
              <h3>{{ item.title }}</h3>
              <NightHtml
                as="p"
                :html="item.text"
              />
            </li>
          </ul>
          <NightHtml
            v-if="section.more"
            as="p"
            class="small"
            :html="section.more"
          />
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
          <NightLinks :links="closingLinks" />
        </div>
      </div>
    </section>
  </div>
</template>
