<script setup lang="ts">
// The copy is in content/built-for/developers.yml and the code in code-samples/.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/built-for/developers')
const { data: samples } = await useCodeSamples()
// The lines the story's code steps have the reader write
const written = computed(() => Object.values(storyLines(samples.value ?? undefined)).reduce((total, count) => total + count, 0))
const { data: extensions } = await useExtensions()
// The themes and extensions shown small beside Extend it
const picks = computed(() => (page.value.extend.picks as string[]).map(slug => extensions.value.find(item => item.slug === slug)).filter(item => !!item))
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
// The smoke that follows the pointer is decoration: its own chunk, only for a mouse, and not for
// visitors who ask for less motion
const BackgroundParticles = defineAsyncComponent(() => import('~/components/home/BackgroundParticles.vue'))
const smoke = ref(false)
onMounted(() => {
  smoke.value = !matchMedia('(prefers-reduced-motion: reduce)').matches && !matchMedia('(pointer: coarse)').matches
})
const tile = (name: string) => `tile-${name.toLowerCase().replace('frankenphp', 'franken-php')}.svg`
</script>

<template>
  <div class="night-page promo">
    <section class="top dev-top">
      <ClientOnly>
        <BackgroundParticles
          v-if="smoke"
          class="dev-smoke"
        />
      </ClientOnly>
      <div class="wrap">
        <div class="say">
          <NightHtml
            as="h1"
            :html="page.hero.title"
          />
          <p>{{ page.hero.description }}</p>
        </div>
        <div class="act">
          <div class="cmd">
            <code>{{ page.hero.command }}</code><NightCopy :text="page.hero.command" />
          </div>
          <NightLinks :links="page.hero.links" />
        </div>
        <DevHeroSplit :sample="samples?.['DevSign.vue']" />
      </div>
    </section>

    <section class="story">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.story.title.replace('{n}', String(written))"
          />
        </div>
        <DevStory
          :steps="page.story.steps"
          :samples="samples ?? {}"
          :labels="{ visitor: page.story.visitor, editor: page.story.editor, address: page.story.address, screen: page.story.screen, back: page.story.back, front: page.story.front, code: page.story.code, result: page.story.result, only: page.story.only, unit: page.story.unit, unitOne: page.story.unitOne, go: page.story.go, total: page.story.total }"
        />
      </div>
    </section>

    <section class="zoom">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.zoom.title"
          />
          <p>{{ page.zoom.text }}</p>
        </div>
        <DevZoom
          :files="page.zoom.files"
          :products="page.zoom.products"
          :samples="samples ?? {}"
          :labels="page.zoom.labels"
        />
      </div>
    </section>

    <section class="under">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.stack.title"
          />
          <p>{{ page.stack.description }}</p>
        </div>
        <figure class="box-figure">
          <DevStack
            :parts="page.stack.parts"
            :labels="page.stack.labels"
          />
          <figcaption class="sr-only">
            <ul>
              <li
                v-for="line in page.stack.summary"
                :key="line"
              >
                {{ line }}
              </li>
            </ul>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="ops">
      <div class="wrap">
        <div class="ops-say">
          <NightHtml
            as="h2"
            :html="page.running.title"
          />
          <p>{{ page.running.text }}</p>
          <p class="ops-one">
            {{ page.running.single }}
          </p>
        </div>
        <ul
          class="tiles"
          aria-label="What the template runs on"
        >
          <li
            v-for="name in page.running.tools"
            :key="name"
          >
            <PromoImg
              :src="tile(name)"
              alt=""
              :width="40"
              :height="40"
            />
            <span>{{ name }}</span>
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

    <section class="extend">
      <div class="wrap">
        <div class="extend-say">
          <NightHtml
            as="h2"
            :html="page.extend.title"
          />
          <p>{{ page.extend.text }}</p>
          <NightLinks :links="page.extend.links" />
        </div>
        <ul class="minis">
          <li
            v-for="item in picks"
            :key="item.slug"
          >
            <PromoImg
              v-if="item.shots[0]?.src"
              class="mini-pic"
              :src="item.shots[0].src"
              alt=""
              :width="1440"
              :height="900"
            />
            <span
              v-else
              class="mini-pic mini-icon"
            ><UIcon name="i-heroicons-swatch" /></span>
            <div>
              <span class="mini-kind">{{ item.type }}<ExtBadge
                v-if="item.status"
                :label="item.status"
              /></span>
              <NuxtLink
                class="mini-name"
                :to="`${EXTENSIONS_PATH}/${item.slug}`"
              >
                {{ item.name }}
              </NuxtLink>
              <p>{{ item.text }}</p>
            </div>
          </li>
          <li>
            <span class="mini-pic mini-icon"><UIcon name="i-heroicons-wrench-screwdriver" /></span>
            <div>
              <span class="mini-kind">Docs</span>
              <NuxtLink
                class="mini-name"
                :to="page.extend.build.to"
              >
                {{ page.extend.build.title }}
              </NuxtLink>
              <p>{{ page.extend.build.text }}</p>
            </div>
          </li>
        </ul>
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
          <div class="cmd">
            <code>{{ page.hero.command }}</code><NightCopy :text="page.hero.command" />
          </div>
          <NightLinks :links="page.closing.links" />
        </div>
      </div>
    </section>
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>

<style src="~/assets/css/night/dev-story.css"></style>

<style src="~/assets/css/night/dev-hero-split.css"></style>

<style src="~/assets/css/night/dev-page.css"></style>

<style src="~/assets/css/night/dev-zoom.css"></style>

<style src="~/assets/css/night/dev-stack.css"></style>
