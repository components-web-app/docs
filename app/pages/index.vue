<script setup lang="ts">
// The copy is in content/index.yml and the code in code-samples/. Classes: `dk` is hidden on phones, `ph` is only for them.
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
// Wide windows show a few lines of each file (Sign.part.*). Phones show fewer, and can open the whole files.
const FILES = [['Sign.php', 'api/src/Entity/Component/Sign.php'], ['Sign.vue', 'app/app/cwa/components/Sign/Sign.vue']] as const
const full = ref(false)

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
      <section class="one">
        <div>
          <NightHtml
            as="h2"
            class="dk"
            :html="steps.data.title"
          />
          <NightHtml
            as="h2"
            class="ph"
            :html="steps.data.phoneTitle"
          />
          <p class="dk">
            {{ steps.data.description }}
          </p>
          <div class="logos">
            <img
              v-for="[id, name] in LOGOS.slice(0, 2)"
              :key="id"
              :src="logo(id)"
              :alt="name"
            >
          </div>
          <div class="bits ph">
            <NightCode
              v-show="!full"
              :sample="samples['Sign.short.php']"
              path="Sign.php"
              short
            />
            <NightCode
              v-show="!full"
              :sample="samples['Sign.short.ts']"
              path="Sign.vue"
              short
            />
            <button
              type="button"
              class="files"
              :aria-expanded="full"
              @click="full = !full"
            >
              {{ full ? 'Show only the main lines' : 'See the full files' }}
            </button>
            <template v-if="full">
              <NightCode
                v-for="[name, path] in FILES"
                :key="name"
                class="whole"
                :sample="samples[name]"
                :path="path"
              />
            </template>
          </div>
        </div>
        <HomeCode clip="desk">
          <NightCode
            :sample="samples['Sign.part.php']"
            :path="FILES[0][1]"
            short
          />
        </HomeCode>
      </section>

      <section class="two">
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
            :path="FILES[1][1]"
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
            tall="real"
            :label="steps.real.film"
          />
        </figure>
      </section>

      <section class="edit">
        <div>
          <h2>
            <NightHtml :html="steps.edit.title" />
            <NightHtml
              class="ph"
              :html="steps.design.title"
            />
          </h2>
          <p class="dk">
            {{ steps.edit.description }}
          </p>
          <p class="ph">
            {{ steps.design.description }}
          </p>
        </div>
        <figure class="sharp">
          <HomeFilm
            clip="stype"
            tall="edit"
            :label="steps.edit.film"
            :tall-label="steps.edit.phoneFilm"
          />
        </figure>
      </section>

      <section class="dk">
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

      <section class="dk">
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

      <section class="mid">
        <div>
          <NightHtml
            as="h2"
            :html="steps.midnight.title"
          />
          <p class="ph">
            {{ steps.draft.description }}
          </p>
        </div>
        <figure>
          <HomeFilm
            clip="end"
            tall="night"
            :label="steps.midnight.film"
            :tall-label="steps.midnight.phoneFilm"
          />
        </figure>
      </section>

      <HomeFlood :flood="page.flood" />
      <HomeLive :live="page.live" />

      <section class="plain end">
        <div>
          <h2>{{ page.audience.title }}</h2>
          <div class="who">
            <div
              v-for="item in page.audience.items"
              :key="item.to"
            >
              <SiteNavLink :link="{ to: item.to, label: `${item.label} →` }" />
              <SiteNavLink :link="item.action" />
            </div>
          </div>
        </div>
      </section>

      <svg
        ref="art"
        class="line-art"
        aria-hidden="true"
      />
    </div>
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/home.css"></style>
