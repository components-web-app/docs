<script setup lang="ts">
// The copy is in content/built-for/content-managers.yml.
import '~/assets/css/night/all'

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
  <div class="night-page promo tall-clips cm">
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
          <NightHtml
            as="h2"
            :html="page.costs.title"
          />
          <p>{{ page.costs.text }}</p>
        </div>
        <div class="when">
          <div
            v-for="side in (['wait', 'now'] as const)"
            :key="side"
            class="when-card"
            :class="`when-${side}`"
          >
            <div
              class="when-pic"
              aria-hidden="true"
            >
              <template v-if="side === 'wait'">
                <span class="when-block when-draft"><em>Draft</em>Fresh suluguni today</span>
                <span class="when-btn">Publish now</span>
              </template>
              <template v-else>
                <span class="when-block">Open every day</span>
                <UIcon
                  name="i-heroicons-arrows-up-down-20-solid"
                  class="when-swap"
                />
                <span class="when-block when-moved"><em>Live</em>Cheese, cut to order</span>
              </template>
            </div>
            <h3>{{ page.costs[side].title }}</h3>
            <ul>
              <li
                v-for="item in page.costs[side].items"
                :key="item"
              >
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
        <ul class="lines when-lines">
          <NightHtml
            v-for="line in page.costs.items"
            :key="line"
            as="li"
            :html="line"
          />
        </ul>
      </div>
    </section>

    <section class="asked">
      <div class="wrap">
        <NightHtml
          as="h2"
          :html="page.questions.title"
        />
        <ul class="cards">
          <li
            v-for="item in page.questions.items"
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
        </div>
      </div>
    </section>

    <section class="end hire">
      <div class="wrap">
        <div>
          <NightHtml
            as="h2"
            :html="page.hire.title"
          />
          <p>{{ page.hire.text }}</p>
        </div>
        <div class="act">
          <NightLinks
            :links="page.hire.links"
            :solid="false"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* The next step for a reader who wants a site built: quieter than the demo above it, under a line */
.hire {
  margin: 0 var(--side);
  padding: var(--s4) 0;
  border-top: 1px solid var(--cwa-line);
}
.hire .wrap {
  padding: 0;
}
.hire h2 {
  font-size: clamp(26px, var(--vw) * 2.6, 36px);
}
</style>
