<script setup lang="ts">
// The copy is in content/index.yml and the code in code-samples/. Phones get the .hero, then HomePhone.vue in place of the .steps.
definePageMeta({ colorMode: 'dark', scrollToTop: true })
const page = await useNightPage('/')
const { data: samples } = await useCodeSamples()
const { baseURL } = useRuntimeConfig().app

useSeoMeta({
  titleTemplate: '',
  title: page.value.title,
  ogTitle: page.value.title,
  description: page.value.description,
  ogDescription: page.value.description
})

const steps = computed(() => page.value.steps)
const LOGOS = [['symfony', 'Symfony'], ['api-platform', 'API Platform'], ['nuxt', 'Nuxt']] as const
const logo = (id: string) => `${baseURL}images/logos/logo-${id}.svg`

const root = useTemplateRef<HTMLElement>('root')
const art = useTemplateRef<SVGSVGElement>('art')
useDottedLine(art, line => root.value && homeLine(root.value, line))
</script>

<template>
  <div
    ref="root"
    class="night-page home-page"
  >
    <div class="hero">
      <div>
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <NightHtml
          as="p"
          :html="page.hero.description"
        />
        <NightLinks :links="page.hero.links" />
        <div class="logos quiet">
          <img
            v-for="[id, name] in LOGOS"
            :key="id"
            :src="logo(id)"
            :alt="name"
          >
        </div>
      </div>
      <HomePlayer :label="page.hero.film" />
    </div>

    <div class="steps">
      <section>
        <div>
          <NightHtml
            as="h2"
            :html="steps.data.title"
          />
          <p>{{ steps.data.description }}</p>
          <div class="logos">
            <img
              v-for="[id, name] in LOGOS.slice(0, 2)"
              :key="id"
              :src="logo(id)"
              :alt="name"
            >
          </div>
        </div>
        <HomeCode clip="desk">
          <NightCode
            :sample="samples['Sign.part.php']"
            path="api/src/Entity/Component/Sign.php"
            short
          />
        </HomeCode>
      </section>

      <section>
        <div>
          <NightHtml
            as="h2"
            :html="steps.component.title"
          />
          <p>{{ steps.component.description }}</p>
          <div class="logos">
            <img
              :src="logo('nuxt')"
              alt="Nuxt"
            >
          </div>
          <SiteNavLink
            class="more"
            :link="steps.component.more"
          />
        </div>
        <HomeCode clip="vue">
          <NightCode
            :sample="samples['Sign.part.vue']"
            path="app/app/cwa/components/Sign/Sign.vue"
            short
          />
        </HomeCode>
      </section>

      <section class="made">
        <div>
          <NightHtml
            as="h2"
            :html="steps.real.title"
          />
          <p>{{ steps.real.description }}</p>
        </div>
        <figure>
          <HomeFilm
            clip="real"
            :label="steps.real.film"
          />
        </figure>
      </section>

      <section>
        <div>
          <NightHtml
            as="h2"
            :html="steps.edit.title"
          />
          <p>{{ steps.edit.description }}</p>
        </div>
        <figure class="sharp">
          <HomeFilm
            clip="stype"
            :label="steps.edit.film"
          />
        </figure>
      </section>

      <section>
        <div>
          <NightHtml
            as="h2"
            :html="steps.design.title"
          />
          <p>{{ steps.design.description }}</p>
          <div class="line">
            <b>Sign.vue</b>
            <code>ticket: { label: <i>'Price ticket'</i>, <span class="_">classes: <i>'price-ticket'</i> }</span></code>
          </div>
          <SiteNavLink
            class="more"
            :link="steps.design.more"
          />
        </div>
        <figure class="sharp">
          <HomeFilm
            clip="sstyle"
            :label="steps.design.film"
          />
        </figure>
      </section>

      <section>
        <div>
          <NightHtml
            as="h2"
            :html="steps.draft.title"
          />
          <p>{{ steps.draft.description }}</p>
          <SiteNavLink
            class="more"
            :link="steps.draft.more"
          />
        </div>
        <figure class="sharp">
          <HomeFilm
            clip="sdate"
            :label="steps.draft.film"
          />
        </figure>
      </section>

      <section>
        <div>
          <NightHtml
            as="h2"
            :html="steps.midnight.title"
          />
        </div>
        <figure>
          <HomeFilm
            clip="end"
            :label="steps.midnight.film"
          />
        </figure>
      </section>

      <HomeFlood :flood="page.flood" />
      <HomeLive :live="page.live" />

      <section class="plain end">
        <div>
          <HomeAudience :audience="page.audience" />
        </div>
      </section>

      <svg
        ref="art"
        class="line-art"
        aria-hidden="true"
      />
    </div>

    <HomePhone
      :page="page"
      :samples="samples"
    />
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/home.css"></style>
