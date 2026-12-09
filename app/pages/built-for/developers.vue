<script setup lang="ts">
// The copy is in content/built-for/developers.yml and the code in code-samples/. Each feature's
// `lines` are line numbers in those files.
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
// Where each idea is in the picture, in percent: left, top, width, height
const outlines = [[0, 0, 100, 6.67], [0, 6.67, 100, 93.33], [20.3, 9.2, 59.4, 11.7], [5.6, 48.9, 88.8, 23.4], [6.9, 49.6, 27.5, 22], [5.9, 78.7, 29.4, 20.3]]
const place = ([left, top, width, height]: number[]) => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` })
const logos = [['symfony', 'Symfony'], ['api-platform', 'API Platform'], ['nuxt', 'Nuxt']]
const { baseURL } = useRuntimeConfig().app
</script>

<template>
  <div class="night-page dev-page">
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

    <section>
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.example.title"
        />
        <p>{{ page.example.description }}</p>
      </div>
      <NightFocus
        :features="page.example.features"
        :files="page.example.files"
        :samples="samples"
      />
      <div class="then">
        <div>
          <h3>{{ page.example.then.title }}</h3>
          <NightHtml
            as="p"
            :html="page.example.then.text"
          />
        </div>
        <NightCode
          :sample="samples['migrate.sh']"
          path="Terminal"
        />
      </div>
      <NightLinks
        kind="read"
        :links="page.example.links"
      />
    </section>

    <section
      v-for="(view, index) in page.views"
      :key="view.title"
      class="view"
      :class="{ flip: Number(index) % 2 }"
    >
      <div>
        <NightHtml
          as="h2"
          :html="view.title"
        />
        <p
          v-for="text in view.body"
          :key="text"
        >
          {{ text }}
        </p>
        <NightLinks
          kind="read"
          :links="view.links"
        />
      </div>
      <NightImage
        v-bind="view.picture"
        :width="1920"
        :height="1280"
        phone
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
        as="p"
        class="busy"
        :html="page.map.note"
      />
      <NightLinks
        kind="read"
        :links="page.map.links"
      />
    </section>

    <section class="ideas">
      <div class="lead">
        <NightHtml
          as="h2"
          :html="page.ideas.title"
        />
        <p>{{ page.ideas.description }}</p>
      </div>
      <div class="two">
        <figure class="shop">
          <NightImage
            src="dev-ideas"
            :width="1280"
            :height="1800"
            :alt="page.ideas.alt"
          />
          <i
            v-for="(outline, index) in outlines"
            :key="index"
            :class="`g${index + 1}`"
            :style="place(outline)"
            aria-hidden="true"
          ><b>{{ index + 1 }}</b></i>
        </figure>
        <ol>
          <li
            v-for="(item, index) in page.ideas.items"
            :key="item.title"
            :class="`g${Number(index) + 1}`"
          >
            <b aria-hidden="true">{{ Number(index) + 1 }}</b>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
            </div>
          </li>
        </ol>
      </div>
      <NightLinks
        kind="read"
        :links="page.ideas.links"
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

    <section class="lists">
      <div
        v-for="column in page.lists.columns"
        :key="column.title"
      >
        <NightHtml
          as="h2"
          :html="column.title"
        />
        <ul>
          <li
            v-for="item in column.items"
            :key="item"
          >
            {{ item }}
          </li>
        </ul>
      </div>
      <NightLinks
        kind="read"
        :links="page.lists.links"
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
  </div>
</template>

<style src="~/assets/css/night/base.css"></style>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/developers.css"></style>
