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
const logos = [['symfony', 'Symfony'], ['api-platform', 'API Platform'], ['nuxt', 'Nuxt']]
const { baseURL } = useRuntimeConfig().app

// One dotted line, from the top into the first section
const root = useTemplateRef<HTMLElement>('root')
const art = useTemplateRef<SVGSVGElement>('art')
useDottedLine(art, ({ W, em, box, dot }) => {
  const heading = box(root.value?.querySelector('#files h2'))
  const x0 = W * 0.56
  const y0 = box(root.value?.querySelector('.top')).b + em * 1.2
  const x1 = heading.l + em * 3
  const y1 = heading.t - em * 1.7
  const m = (y0 + y1) / 2
  const q = Math.min((y1 - y0) * 0.3, em * 3.4)
  const xm = (x0 + x1) / 2
  dot(`M${x0} ${y0}C${x0 + em} ${m - q * 0.2} ${x0 - em} ${m + q * 0.35} ${x0 - em * 6} ${m + q * 0.35}S${xm + q * 0.4} ${m + q * 0.9} ${xm - q * 0.75} ${m + q * 0.15}S${xm - q * 0.1} ${m - q * 1.05} ${xm + q * 0.5} ${m - q * 0.35}S${xm - q * 0.7} ${m + q * 0.75} ${xm - q * 2.2} ${m + q * 0.2}S${x1 - em * 0.6} ${m - q * 0.5} ${x1} ${y1}`)
})
</script>

<template>
  <div
    ref="root"
    class="night-page dev-page"
  >
    <section class="top">
      <NightHtml
        as="h1"
        :html="page.hero.title"
      />
      <p>{{ page.hero.description }}</p>
      <div class="cmd">
        <code>{{ page.hero.command }}</code><NightCopy :text="page.hero.command" />
      </div>
      <NightLinks :links="page.hero.links" />
      <div class="logos">
        <img
          v-for="[id, name] in logos"
          :key="id"
          :src="`${baseURL}images/logos/logo-${id}.svg`"
          :alt="name"
        >
      </div>
    </section>

    <section id="files">
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.files.title"
        />
      </div>
      <NightFiles
        :files="page.files.items"
        :samples="samples"
        :alt="page.files.alt"
      >
        <NightLinks
          kind="read"
          :links="page.files.links"
        />
      </NightFiles>
    </section>

    <section>
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.first.title"
        />
        <p>{{ page.first.description }}</p>
      </div>
      <ol class="hour">
        <li
          v-for="step in page.first.steps"
          :key="step.title"
        >
          <div
            v-if="step.terminal"
            class="term"
            role="img"
            :aria-label="step.alt"
          >
            <NightHtml
              as="pre"
              :html="step.terminal"
            />
          </div>
          <NightImage
            v-else
            :src="step.src"
            :alt="step.alt"
            :width="1920"
            :height="800"
          />
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
      <NightLinks
        kind="read"
        :links="page.first.links"
      />
    </section>

    <section>
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.limits.title"
        />
        <p>{{ page.limits.description }}</p>
      </div>
      <div class="limit">
        <div>
          <NightCode
            :sample="samples['HomePageTemplate.vue']"
            :path="page.limits.path"
          />
          <p>{{ page.limits.text }}</p>
        </div>
        <NightImage
          src="dev-dialog"
          :width="1440"
          :height="768"
          :alt="page.limits.alt"
        />
      </div>
      <div class="api">
        <h3>{{ page.limits.api.title }}</h3>
        <p>{{ page.limits.api.text }}</p>
        <dl>
          <div
            v-for="item in page.limits.api.items"
            :key="item.title"
          >
            <dt>{{ item.title }}</dt>
            <NightHtml
              as="dd"
              :html="item.text"
            />
          </div>
        </dl>
      </div>
      <NightLinks
        kind="read"
        :links="page.limits.links"
      />
    </section>

    <section>
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.map.title"
        />
        <p>{{ page.map.description }}</p>
      </div>
      <figure
        class="map"
        role="img"
        :aria-label="page.map.alt"
      >
        <NightMap />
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
        v-for="note in page.map.notes"
        :key="note"
        as="p"
        class="busy"
        :html="note"
      />
      <NightLinks
        kind="read"
        :links="page.map.links"
      />
    </section>

    <section>
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.running.title"
        />
      </div>
      <div class="rows">
        <div
          v-for="item in page.running.items"
          :key="item.title"
        >
          <h3>{{ item.title }}<small>{{ item.label }}</small></h3>
          <div>
            <NightHtml
              as="p"
              :html="item.text"
            />
            <NightLinks
              kind="read"
              :links="item.links"
            />
          </div>
        </div>
      </div>
    </section>

    <section>
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.questions.title"
        />
      </div>
      <div class="asks">
        <details
          v-for="item in page.questions.items"
          :key="item.title"
        >
          <summary><h3>{{ item.title }}</h3></summary>
          <div>
            <NightHtml
              as="p"
              :html="item.text"
            />
            <NightLinks
              kind="read"
              :links="item.links"
            />
          </div>
        </details>
      </div>
    </section>

    <section class="end">
      <NightHtml
        as="h2"
        :html="page.closing.title"
      />
      <div class="cmd">
        <code>{{ page.hero.command }}</code><NightCopy :text="page.hero.command" />
      </div>
      <NightLinks :links="page.closing.links" />
    </section>

    <NightCommunity />

    <svg
      ref="art"
      class="line-art"
      aria-hidden="true"
    />
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/developers.css"></style>
