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

const cwa = COMPARISON_PRODUCTS.find(product => product.id === 'cwa')!
const others = COMPARISON_PRODUCTS.filter(product => product.id !== 'cwa')
// The pricing row is words, not a mark, so the summary leaves it to each product's own table
const marked = COMPARISON_ROWS.filter(row => row.cells.cwa?.value !== 'text')

// One product's table shows at a time once the page runs; without JavaScript they're all there.
const picked = ref<string>(page.value.product.first)
const running = ref(false)
function pick(id: string, scroll = false) {
  picked.value = id
  history.replaceState(history.state, '', `#with-${id}`)
  if (scroll) {
    nextTick(() => document.getElementById('with')?.scrollIntoView({ behavior: prefersStill() ? 'auto' : 'smooth' }))
  }
}
onMounted(() => {
  const id = location.hash.match(/^#with-(.+)$/)?.[1]
  if (id && others.some(product => product.id === id)) {
    picked.value = id
    nextTick(() => document.getElementById('with')?.scrollIntoView())
  }
  running.value = true
})
const mark = (cell?: ComparisonCell) => COMPARISON_MARKS[cell?.value ?? 'unknown']
</script>

<template>
  <div class="night-page promo">
    <section class="ctop">
      <div class="wrap">
        <p class="kick">
          {{ page.hero.kicker }}
        </p>
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <p class="small">
          {{ page.hero.small }}
        </p>
      </div>
    </section>

    <section class="glance">
      <div class="wrap">
        <h2>{{ page.glance.title }}</h2>
        <div class="mx-wrap">
          <table class="mx">
            <caption>{{ page.glance.caption }}</caption>
            <thead>
              <tr>
                <th scope="col">
                  <span class="vh">What</span>
                </th>
                <th scope="col">
                  {{ cwa.name }}
                </th>
                <th
                  v-for="product in others"
                  :key="product.id"
                  scope="col"
                >
                  <a
                    :href="`#with-${product.id}`"
                    @click.prevent="pick(product.id, true)"
                  >{{ product.name }}</a>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in marked"
                :key="row.id"
              >
                <th scope="row">
                  {{ row.label }}
                </th>
                <td
                  v-for="product in COMPARISON_PRODUCTS"
                  :key="product.id"
                  :class="`v-${row.cells[product.id]?.value ?? 'unknown'}`"
                >
                  {{ mark(row.cells[product.id]) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <NightHtml
          as="p"
          class="small legend"
          :html="page.glance.legend"
        />
      </div>
    </section>

    <section
      id="with"
      class="one"
    >
      <div class="wrap">
        <h2>{{ page.product.title }}</h2>
        <p>{{ page.product.description }}</p>
        <NightHtml
          as="p"
          class="small legend ph"
          :html="page.glance.legend"
        />
        <div
          v-if="running"
          class="pick"
          role="group"
          aria-label="Compare CWA with"
        >
          <button
            v-for="product in others"
            :key="product.id"
            type="button"
            :aria-pressed="picked === product.id"
            @click="pick(product.id)"
          >
            {{ product.name }}
          </button>
        </div>
        <div
          v-for="product in others"
          v-show="!running || picked === product.id"
          :id="`with-${product.id}`"
          :key="product.id"
          class="pane"
        >
          <h3>CWA beside {{ product.name }}</h3>
          <p class="asof">
            Accurate as of {{ product.asOf ?? COMPARISON_AS_OF }}.
          </p>
          <table class="vs">
            <thead>
              <tr>
                <th scope="col">
                  <span class="vh">What</span>
                </th>
                <th scope="col">
                  {{ cwa.name }}
                </th>
                <th scope="col">
                  {{ product.name }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in COMPARISON_ROWS"
                :key="row.id"
              >
                <th scope="row">
                  {{ row.label }}
                </th>
                <td
                  v-for="side in [cwa, product]"
                  :key="side.id"
                >
                  <i>{{ side.name }}</i><b
                    v-if="row.cells[side.id]?.value !== 'text'"
                    :class="`v-${row.cells[side.id]?.value ?? 'unknown'}`"
                  >{{ mark(row.cells[side.id]) }}</b> <span>{{ row.cells[side.id]?.note }}</span>
                </td>
              </tr>
            </tbody>
          </table>
          <p class="srcs">
            Where {{ product.name }}’s cells came from:
            <template
              v-for="(source, index) in product.sources"
              :key="source.url"
            >
              <a :href="source.url">{{ source.label }}</a>{{ index < product.sources.length - 1 ? ', ' : '.' }}
            </template>
          </p>
        </div>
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
