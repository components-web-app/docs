<script setup lang="ts">
// The copy is in content/index.yml and the code in code-samples/. Phones get the .hero, then HomePhone.vue in place of the .steps.
import '~/assets/css/night/all'

definePageMeta({ colorMode: 'dark', scrollToTop: true })
const page = await useNightPage('/')
// The client brief and its count come from the Features page's list
const featuresPage = await useNightPage('/features')
const brief = computed(() => clientBrief(featuresPage.value.areas))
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
      <HomePlayer
        :label="page.hero.film"
        :name="page.hero.filmName"
      />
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
        <HomeCode
          clip="desk"
          :name="steps.data.filmName"
        >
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
        </div>
        <HomeCode
          clip="vue"
          :name="steps.component.filmName"
        >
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
            :name="steps.real.filmName"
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
            :name="steps.edit.filmName"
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
        </div>
        <figure class="sharp">
          <HomeFilm
            clip="sstyle"
            :label="steps.design.film"
            :name="steps.design.filmName"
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
        </div>
        <figure class="sharp">
          <HomeFilm
            clip="sdate"
            :label="steps.draft.film"
            :name="steps.draft.filmName"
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
            :name="steps.midnight.filmName"
          />
        </figure>
      </section>

      <HomeFlood
        :flood="page.flood"
        :brief="brief"
      />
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
      :brief="brief"
    />

    <section class="plan">
      <NightHtml
        as="h2"
        :html="page.plan.title"
      />
      <p>{{ page.plan.description }}</p>
      <div class="ask">
        <span>{{ page.plan.message }}</span><NightCopy :text="page.plan.message" />
      </div>
      <NightLinks
        :links="page.plan.links"
        :solid="false"
      />
    </section>
  </div>
</template>
