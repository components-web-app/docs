<script setup lang="ts">
// The copy is in content/built-for/agencies.yml, and the comparison's marks in utils/comparison.ts.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/built-for/agencies')
const { data: samples } = await useCodeSamples()
// What's in the box: the Developers page's diagram and words, so the two pages always match
const developers = await useNightPage('/built-for/developers')
const stack = computed(() => developers.value.stack)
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
// The comparison: CWA vs one product at a time, ApostropheCMS first, on the shortlist's rows
const others = COMPARISON_PRODUCTS.filter(product => product.id !== 'cwa').map(product => product.id)
const shortlist = COMPARISON_CLOSEST.rows.map(row => row.id)

// The sites' strip scrolls sideways by touch, trackpad, Tab or the arrow buttons; the buttons move one card
const strip = useTemplateRef('strip')
const atStart = ref(true)
const atEnd = ref(false)
function edges() {
  const element = strip.value
  if (!element) {
    return
  }
  atStart.value = element.scrollLeft < 8
  atEnd.value = element.scrollLeft + element.clientWidth > element.scrollWidth - 8
}
function slide(direction: number) {
  const element = strip.value
  const card = element?.querySelector('li')
  if (!element || !card) {
    return
  }
  element.scrollBy({ left: direction * (card.offsetWidth + 24), behavior: prefersStill() ? 'auto' : 'smooth' })
}
function host(url: string) {
  return new URL(url).host
}
onMounted(edges)
</script>

<template>
  <div class="night-page promo tall-clips agencies">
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
        </div>
        <PromoClip v-bind="page.hero.clip" />
      </div>
    </section>

    <PromoFeat
      v-for="feature in page.sections"
      :key="feature.title"
      :feature="feature"
      :samples="samples"
    />

    <section class="sites">
      <div class="wrap">
        <div class="head sites-head">
          <NightHtml
            as="h2"
            :html="page.sites.title"
          />
          <div
            class="sites-nav"
            aria-hidden="true"
          >
            <button
              type="button"
              tabindex="-1"
              :disabled="atStart"
              @click="slide(-1)"
            >
              <UIcon name="i-heroicons-arrow-left" />
            </button>
            <button
              type="button"
              tabindex="-1"
              :disabled="atEnd"
              @click="slide(1)"
            >
              <UIcon name="i-heroicons-arrow-right" />
            </button>
          </div>
        </div>
      </div>
      <ul
        ref="strip"
        class="strip"
        :aria-label="page.sites.label"
        @scroll.passive="edges"
      >
        <li
          v-for="site in page.sites.items"
          :key="site.url"
        >
          <a
            :href="site.url"
            target="_blank"
            rel="noopener noreferrer"
          >
            <PromoImg
              :src="site.src"
              alt=""
              :width="720"
              :height="450"
            />
            <b>{{ site.name }}</b>
            <span class="site-line">{{ site.line }}</span>
            <small>{{ host(site.url) }}</small>
          </a>
        </li>
      </ul>
    </section>

    <section class="plain">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.costs.title"
          />
        </div>
        <ul class="lines">
          <NightHtml
            v-for="line in page.costs.items"
            :key="line"
            as="li"
            :html="line"
          />
        </ul>
        <p class="cost">
          {{ page.costs.note }}
        </p>
      </div>
    </section>

    <section class="box">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="stack.title"
          />
          <p>{{ stack.description }}</p>
        </div>
        <figure class="box-figure">
          <DevStack
            :parts="stack.parts"
            :labels="stack.labels"
          />
          <figcaption class="sr-only">
            <ul>
              <li
                v-for="line in stack.summary"
                :key="line"
              >
                {{ line }}
              </li>
            </ul>
          </figcaption>
        </figure>
        <div class="perf">
          <UIcon
            name="i-heroicons-bolt"
            class="perf-icon"
          />
          <div>
            <p class="perf-text">
              {{ page.performance.text }}
            </p>
            <p class="perf-note">
              {{ page.performance.note }}
            </p>
            <p class="perf-spec">
              {{ page.performance.spec }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="ticks">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.compliance.title"
          />
        </div>
        <ul class="tick-list">
          <li
            v-for="item in page.compliance.items"
            :key="item.title"
          >
            <UIcon
              name="i-heroicons-check-circle"
              class="tick-icon"
            />
            <div>
              <b>{{ item.title }}</b>
              <p>{{ item.text }}</p>
              <NuxtLink
                v-if="item.link"
                class="tick-link"
                :to="item.link.to"
              >
                {{ item.link.label }}
              </NuxtLink>
            </div>
          </li>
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

    <section class="ref">
      <div class="wrap">
        <div class="pair">
          <div>
            <NightHtml
              as="h2"
              :html="page.fit.title"
            />
            <NightLinks
              class="cmp-more"
              :solid="false"
              :links="page.fit.links"
            />
          </div>
          <NightCompare
            :products="others"
            :rows="shortlist"
            first="apostrophe"
            :caption="page.fit.caption"
            short
          />
        </div>
      </div>
    </section>

    <PromoCommunity />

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
          <ol class="script">
            <li
              v-for="(line, index) in (page.closing.script as string[])"
              :key="line"
            >
              <b class="num">{{ index + 1 }}</b>{{ line }}
            </li>
          </ol>
          <NightLinks :links="page.closing.links" />
        </div>
      </div>
    </section>
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>

<style src="~/assets/css/night/dev-stack.css"></style>

<style src="~/assets/css/night/agencies.css"></style>
