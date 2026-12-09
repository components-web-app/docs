<script setup lang="ts">
// The copy is in content/built-for/developers.yml and the code in code-samples/.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/built-for/developers')
const { data: samples } = await useCodeSamples()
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
      </div>
    </section>

    <section class="story">
      <div class="wrap">
        <DevStory
          :steps="page.story.steps"
          :samples="samples ?? {}"
          :labels="{ visitor: page.story.visitor, editor: page.story.editor, address: page.story.address, screen: page.story.screen, back: page.story.back, front: page.story.front, code: page.story.code, result: page.story.result }"
        />
      </div>
    </section>

    <section class="under">
      <div class="wrap">
        <div class="head with-ill">
          <div>
            <NightHtml
              as="h2"
              :html="page.map.title"
            />
            <p>{{ page.map.description }}</p>
          </div>
          <figure class="ill">
            <PromoImg
              src="ill-home-giants.svg"
              :alt="page.map.ill"
              :width="303"
              :height="303"
            />
          </figure>
        </div>
        <figure
          class="map"
          role="img"
          :aria-label="page.map.alt"
        >
          <PromoMap />
        </figure>
        <ol class="flow">
          <li
            v-for="step in page.map.steps"
            :key="step.title"
          >
            <b>{{ step.title }}</b>{{ step.text }}
          </li>
        </ol>
        <NightHtml
          as="p"
          class="note"
          :html="page.map.note"
        />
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
        <NightHtml
          as="h2"
          :html="page.extend.title"
        />
        <div>
          <p>{{ page.extend.text }}</p>
          <NightLinks :links="page.extend.links" />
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

<style src="~/assets/css/night/dev-page.css"></style>
