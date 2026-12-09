<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

// The home page under the hero, on phones. Every part goes heading, one line, then something to look
// at. `tall` clips are for phones held upright.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const props = defineProps<{ page: any, samples: Record<string, CodeSample> }>()
const steps = computed(() => props.page.steps)
const films = computed(() => [
  { ...steps.value.edit, clip: 'stype', tall: 'type' },
  { ...steps.value.design, clip: 'sstyle', tall: 'style' },
  { ...steps.value.phoneDraft, clip: 'end', tall: 'clock' }
])
const features = computed(() => [...props.page.flood.big, ...props.page.flood.large].map((text: string) => text.replace('|', ' ')))
</script>

<template>
  <div class="phone">
    <section
      v-for="step in films"
      :key="step.clip"
    >
      <div>
        <NightHtml
          as="h2"
          :html="step.title"
        />
        <p>{{ step.description }}</p>
      </div>
      <figure>
        <HomeFilm
          :clip="step.clip"
          :tall="step.tall"
          :label="step.film"
        />
      </figure>
    </section>

    <section>
      <div>
        <NightHtml
          as="h2"
          :html="steps.phoneCode.title"
        />
        <p>{{ steps.phoneCode.description }}</p>
      </div>
      <div class="bits">
        <NightCode
          :sample="samples['Sign.short.php']"
          path="Sign.php"
          short
        />
        <NightCode
          :sample="samples['Sign.short.vue']"
          path="Sign.vue"
          short
        />
        <SiteNavLink
          class="more"
          :link="steps.component.more"
        />
      </div>
    </section>

    <section class="list">
      <NightHtml
        as="h2"
        :html="page.flood.title"
      />
      <ul>
        <li
          v-for="feature in features"
          :key="feature"
        >
          {{ feature }}
        </li>
      </ul>
      <NightLinks :links="page.flood.links" />
    </section>

    <section class="real">
      <div>
        <NightHtml
          as="h2"
          :html="page.live.title"
        />
        <p>{{ page.live.description }}</p>
      </div>
      <ul>
        <li
          v-for="site in realSites"
          :key="site.id"
        >
          <a
            :href="site.url"
            target="_blank"
            rel="noopener"
          >
            <NightImage
              :src="`site-${site.id}`"
              :width="720"
              :height="450"
              alt=""
            />
            {{ site.name }}
          </a>
        </li>
      </ul>
    </section>

    <section class="ends">
      <HomeAudience :audience="page.audience" />
    </section>
  </div>
</template>
