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
// On phones, each step of the first hour folds, and its title opens it
const phone = usePhone()
const open = ref<number[]>([])
const flip = (index: number) => open.value = open.value.includes(index) ? open.value.filter(item => item !== index) : [...open.value, index]
const tile = (name: string) => `tile-${name.toLowerCase().replace('frankenphp', 'franken-php')}.svg`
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
          <div class="cmd">
            <code>{{ page.hero.command }}</code><NightCopy :text="page.hero.command" />
          </div>
          <NightLinks :links="page.hero.links" />
        </div>
        <div class="hero-run">
          <p class="hero-intro">
            {{ page.hero.intro }}
          </p>
          <PromoSteps
            :files="page.hero.files"
            :steps="page.hero.steps"
            :source="page.hero.source"
            :setup="page.hero.setup"
            :samples="samples ?? {}"
          />
          <p class="hero-after">
            {{ page.hero.after }}
          </p>
        </div>
      </div>
    </section>

    <section class="see">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.files.title"
          />
        </div>
        <PromoFiles
          :files="page.files.items"
          :samples="samples"
          :alt="page.files.alt"
        />
      </div>
    </section>

    <section class="hour">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.first.title"
          />
          <p>{{ page.first.description }}</p>
        </div>
        <ol class="steps">
          <li
            v-for="(step, index) in (page.first.steps as { title: string, text: string, src: string, alt: string, terminal?: string }[])"
            :key="step.title"
            :class="{ fold: phone, open: open.includes(index) }"
          >
            <b class="num">{{ index + 1 }}</b>
            <div class="txt">
              <h3>
                <button
                  v-if="phone"
                  type="button"
                  :aria-expanded="open.includes(index)"
                  @click="flip(index)"
                >
                  {{ step.title }}
                </button>
                <template v-else>
                  {{ step.title }}
                </template>
              </h3>
              <p>{{ step.text }}</p>
            </div>
            <div class="see">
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
              <PromoImg
                v-else
                :src="step.src"
                :alt="step.alt"
                :width="1920"
                :height="800"
              />
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section class="keys">
      <div class="wrap">
        <div class="row">
          <div class="head">
            <NightHtml
              as="h2"
              :html="page.limits.title"
            />
            <p>{{ page.limits.description }}</p>
          </div>
          <PromoImg
            class="dialog"
            src="dev-dialog"
            :alt="page.limits.alt"
            :width="1440"
            :height="768"
          />
        </div>
        <div class="rule">
          <PromoFold :label="page.limits.fold">
            <NightCode
              :sample="samples['HomePageTemplate.vue']"
              :path="page.limits.path"
            />
          </PromoFold>
          <p>{{ page.limits.text }}</p>
          <p>{{ page.limits.api }}</p>
        </div>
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
        <PromoFold :label="page.map.fold">
          <ol class="flow">
            <li
              v-for="step in page.map.steps"
              :key="step.title"
            >
              <b>{{ step.title }}</b>{{ step.text }}
            </li>
          </ol>
        </PromoFold>
        <NightHtml
          as="p"
          class="note"
          :html="page.map.note"
        />
      </div>
    </section>

    <section class="ref">
      <div class="wrap">
        <div class="pair">
          <div>
            <NightHtml
              as="h2"
              :html="page.running.title"
            />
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
          <div class="hosts">
            <div
              v-for="item in page.running.items"
              :key="item.title"
            >
              <h3>{{ item.title }} <small>{{ item.label }}</small></h3>
              <p>{{ item.text }}</p>
            </div>
          </div>
        </div>
        <div class="pair">
          <NightHtml
            as="h2"
            :html="page.questions.title"
          />
          <PromoAsks :items="page.questions.items" />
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
