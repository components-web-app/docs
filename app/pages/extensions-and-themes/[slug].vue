<script setup lang="ts">
// One theme or extension, from its entry in content/extensions.yml.
definePageMeta({ colorMode: 'dark' })
const route = useRoute()
const { data: items } = await useExtensions()
const item = computed(() => items.value.find(entry => entry.slug === route.params.slug))
if (!item.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}
const title = computed(() => `${item.value!.name}: a CWA ${item.value!.type.toLowerCase()}`)
useSeoMeta({
  title: () => title.value,
  ogTitle: () => title.value,
  description: () => item.value!.summary,
  ogDescription: () => item.value!.summary
})
defineOgImage('Docs.satori', {
  title: title.value,
  description: item.value.summary
})
</script>

<template>
  <div class="night-page promo">
    <ExtShell>
      <article
        v-if="item"
        class="xitem"
      >
        <header>
          <span class="kind">{{ item.type }}<template v-if="item.version"> · {{ item.version }}</template><ExtBadge
            v-if="item.status"
            :label="item.status"
          /></span>
          <h1>{{ item.name }}</h1>
          <p>{{ item.summary }}</p>
          <p
            v-if="item.note"
            class="note"
          >
            {{ item.note }}
          </p>
        </header>

        <ExtShot
          v-for="(shot, index) in item.shots"
          :key="index"
          :shot="shot"
          :name="item.name"
        />

        <section aria-labelledby="adds">
          <h2 id="adds">
            What it adds
          </h2>
          <ul class="adds">
            <li
              v-for="line in item.adds"
              :key="line"
            >
              {{ line }}
            </li>
          </ul>
        </section>

        <section
          v-if="item.providers"
          aria-labelledby="providers"
        >
          <h2 id="providers">
            Payment providers
          </h2>
          <NightHtml
            as="p"
            :html="item.providers"
          />
        </section>

        <section aria-labelledby="install">
          <h2 id="install">
            Install
          </h2>
          <div class="cmd">
            <code>{{ item.install.command }}</code><NightCopy :text="item.install.command" />
          </div>
          <NightHtml
            v-for="step in item.install.steps"
            :key="step"
            as="p"
            :html="step"
          />
          <p class="more">
            <SiteNavLink :link="item.install.docs" />
          </p>
        </section>

        <section aria-labelledby="source">
          <h2 id="source">
            Source
          </h2>
          <p>
            MIT licensed, on GitHub: <a :href="item.repo">{{ item.name }} on GitHub</a>
          </p>
        </section>
      </article>
    </ExtShell>
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>

<style scoped>
.xitem {
  max-width: 880px;
  padding: var(--s5) 0 var(--s6);
}
.kind {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  font-size: 16px;
  font-weight: 600;
  color: var(--cwa-muted);
}
h1 {
  margin-top: 8px;
}
header p {
  margin-top: var(--s3);
  font-size: 1.1em;
}
header .note {
  margin-top: 12px;
  font-size: 16px;
  color: var(--cwa-muted);
}
.ext-shot {
  margin-top: var(--s5);
}
section {
  padding: 0;
  margin-top: var(--s5);
}
h2 {
  font-size: clamp(26px, 2vw, 36px);
}
.adds {
  display: grid;
  gap: 12px;
  margin-top: var(--s3);
}
.adds li {
  position: relative;
  padding-left: 24px;
  color: var(--cwa-para);
}
.adds li::before {
  content: "";
  position: absolute;
  top: .7em;
  left: 0;
  width: 10px;
  height: 2px;
  background: var(--cwa-teal);
}
.cmd {
  margin: var(--s3) 0;
}
section > p + p {
  margin-top: 12px;
}
section > p {
  margin-top: var(--s3);
}
.cmd + p {
  margin-top: 0;
}
.more a,
section > p > a {
  font-weight: 600;
}
@media (max-width: 700px) {
  .xitem {
    padding-top: 40px;
  }
  .cmd {
    width: 100%;
  }
  .cmd code {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
</style>
