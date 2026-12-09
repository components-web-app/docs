<script setup lang="ts">
// The words are in content/compare.yml, and every product, row, mark and source in utils/comparison.ts.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/compare')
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

// CWA vs one product at a time, every row but the pricing one, which shows under the table
const others = COMPARISON_PRODUCTS.filter(product => product.id !== 'cwa').map(product => product.id)
const rows = COMPARISON_ROWS.map(row => row.id)
</script>

<template>
  <div class="night-page promo">
    <section class="top dev-top">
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
        <DevHeroSplit>
          <NightCompare
            compact
            short
            :products="others"
            :rows="page.hero.card.rows"
            :first="page.glance.first"
            :labels="page.hero.card"
          />
        </DevHeroSplit>
        <p class="small">
          {{ page.hero.small }}
        </p>
      </div>
    </section>

    <section class="glance">
      <div class="wrap">
        <NightHtml
          as="h2"
          :html="page.glance.title"
        />
        <p class="glance-lead">
          {{ page.glance.description }}
        </p>
        <NightCompare
          :products="others"
          :rows="rows"
          :first="page.glance.first"
          :caption="page.glance.caption"
          hash
        />
        <NightHtml
          as="p"
          class="small legend"
          :html="page.glance.legend"
        />
      </div>
    </section>

    <section class="appr">
      <div class="wrap">
        <h2>{{ page.approaches.title }}</h2>
        <p>{{ page.approaches.description }}</p>
        <table class="ap">
          <thead>
            <tr>
              <th scope="col">
                <span class="vh">What</span>
              </th>
              <th
                v-for="column in page.approaches.columns"
                :key="column"
                scope="col"
              >
                {{ column }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in page.approaches.rows"
              :key="row[0]"
            >
              <th scope="row">
                {{ row[0] }}
              </th>
              <td
                v-for="(cell, index) in row.slice(1)"
                :key="index"
                :data-l="page.approaches.columns[index]"
              >
                {{ cell }}
              </td>
            </tr>
          </tbody>
        </table>
        <p class="small">
          {{ page.approaches.examples }}
        </p>
      </div>
    </section>

    <section class="end">
      <div class="wrap">
        <div>
          <NightHtml
            as="h2"
            :html="page.closing.title"
          />
          <NightHtml
            as="p"
            :html="page.closing.text"
          />
        </div>
        <div class="act">
          <NightLinks :links="page.closing.links" />
        </div>
      </div>
    </section>
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>

<style src="~/assets/css/night/dev-hero-split.css"></style>
