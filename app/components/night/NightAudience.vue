<script setup lang="ts">
// Built for Agencies and Built for Content Managers: a list of sections from content/built-for/.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
defineProps<{ page: any }>()
</script>

<template>
  <div class="night-page audience-page">
    <section :class="['top', { hero: page.hero.film }]">
      <div>
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <p>{{ page.hero.description }}</p>
        <NightLinks :links="page.hero.links" />
      </div>
      <HomePlayer
        v-if="page.hero.film"
        :label="page.hero.film"
      />
    </section>

    <section
      v-for="(section, index) in page.sections"
      :key="index"
    >
      <div
        v-if="section.type === 'split'"
        class="split"
      >
        <div
          v-for="column in section.columns"
          :key="column.title"
        >
          <NightHtml
            as="h2"
            :html="column.title"
          />
          <ul>
            <NightHtml
              v-for="item in column.items"
              :key="item"
              as="li"
              :html="item"
            />
          </ul>
          <NightHtml
            v-for="text in column.body"
            :key="text"
            as="p"
            :html="text"
          />
        </div>
      </div>
      <div
        v-else
        :class="{ two: section.images, flip: section.flip }"
      >
        <div>
          <NightHtml
            as="h2"
            :html="section.title"
          />
          <NightHtml
            v-for="text in section.body"
            :key="text"
            as="p"
            :html="text"
          />
        </div>
        <div
          v-if="section.images"
          class="side"
        >
          <NightImage
            v-for="image in section.images"
            :key="image.src"
            v-bind="image"
          />
          <small v-if="section.note">{{ section.note }}</small>
          <div
            v-if="section.pair"
            class="pair"
          >
            <figure
              v-for="{ caption, ...image } in section.pair"
              :key="image.src"
            >
              <NightImage v-bind="image" />
              <figcaption>{{ caption }}</figcaption>
            </figure>
          </div>
        </div>
        <ul
          v-if="section.type === 'cards'"
          class="cards"
        >
          <li
            v-for="item in section.items"
            :key="item.title"
          >
            <b>{{ item.title }}</b>{{ item.text }}
          </li>
        </ul>
        <div
          v-if="section.type === 'sites'"
          class="sites"
        >
          <a
            v-for="site in realSites"
            :key="site.id"
            :href="site.url"
            target="_blank"
            rel="noopener"
          >
            <NightImage
              :src="`site-${site.id}`"
              alt=""
            />
            {{ site.name }}
          </a>
        </div>
      </div>
    </section>

    <section class="faq">
      <h2>{{ page.faq.title }}</h2>
      <details
        v-for="item in page.faq.items"
        :key="item.question"
      >
        <summary>{{ item.question }}</summary>
        <NightHtml
          as="p"
          :html="item.answer"
        />
      </details>
    </section>

    <section class="end">
      <NightHtml
        as="h2"
        :html="page.closing.title"
      />
      <p>{{ page.closing.description }}</p>
      <NightLinks :links="page.closing.links" />
    </section>
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/audience.css"></style>
