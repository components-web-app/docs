<script setup lang="ts">
// The copy is in content/built-for/agencies.yml, and the table's marks in utils/comparison.ts.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/built-for/agencies')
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
const products = COMPARISON_CLOSEST.products.map(id => COMPARISON_PRODUCTS.find(product => product.id === id)!)
</script>

<template>
  <div class="night-page promo tall-clips">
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
        <div class="head">
          <h2>{{ page.sites.title }}</h2>
        </div>
        <div class="two-up">
          <a
            v-for="site in page.sites.items"
            :key="site.url"
            :href="site.url"
          >
            <PromoImg
              :src="site.src"
              alt=""
            />
            <span>{{ site.name }}</span>
          </a>
        </div>
        <NightHtml
          as="p"
          class="more-sites"
          :html="page.sites.more"
        />
      </div>
    </section>

    <section class="plain">
      <div class="wrap">
        <div class="head">
          <h2>{{ page.costs.title }}</h2>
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

    <section class="ref">
      <div class="wrap">
        <div class="pair">
          <h2>{{ page.questions.title }}</h2>
          <div class="facts">
            <div
              v-for="item in page.questions.items"
              :key="item.title"
            >
              <h3>{{ item.title }}</h3>
              <NightHtml
                as="p"
                :html="item.text"
              />
              <PromoDocs :links="item.links" />
            </div>
          </div>
        </div>
        <div class="pair">
          <h2>{{ page.fit.title }}</h2>
          <div>
            <div class="fit">
              <div
                v-for="side in [page.fit.good, page.fit.else]"
                :key="side.title"
              >
                <h3>{{ side.title }}</h3>
                <ul>
                  <NightHtml
                    v-for="item in side.items"
                    :key="item"
                    as="li"
                    :html="item"
                  />
                </ul>
              </div>
            </div>
            <table class="cmp">
              <caption>{{ page.fit.caption }}</caption>
              <thead>
                <tr>
                  <th><span class="vh">What</span></th>
                  <th
                    v-for="product in products"
                    :key="product.id"
                    scope="col"
                  >
                    {{ product.name }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in COMPARISON_CLOSEST.rows"
                  :key="row.id"
                >
                  <th scope="row">
                    {{ row.short ?? row.label }}
                  </th>
                  <td
                    v-for="product in products"
                    :key="product.id"
                    :class="`v-${row.cells[product.id]?.value}`"
                  >
                    {{ COMPARISON_MARKS[row.cells[product.id]?.value ?? 'unknown'] }}
                  </td>
                </tr>
              </tbody>
            </table>
            <PromoDocs :links="page.fit.links" />
          </div>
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
              v-for="(line, index) in page.closing.script"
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
