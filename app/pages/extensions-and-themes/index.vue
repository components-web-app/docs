<script setup lang="ts">
// The copy is in content/extensions-and-themes.yml, the list in content/extensions.yml and the code in code-samples/.
import '~/assets/css/night/all'

definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/extensions-and-themes')
const { data: samples } = await useCodeSamples()
const { data: items } = await useExtensions()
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

// What's ready to add, then what's still being built (it has a `status`)
const groups = computed(() => [
  { title: page.value.available.ready, items: items.value.filter(item => !item.status) },
  { title: page.value.available.soon, items: items.value.filter(item => item.status) }
].filter(group => group.items.length))
</script>

<template>
  <div class="night-page promo">
    <ExtShell>
      <section class="ftop xtop">
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <p>{{ page.hero.description }}</p>
        <dl class="kinds">
          <div
            v-for="kind in page.hero.kinds"
            :key="kind.name"
          >
            <dt>{{ kind.name }}</dt>
            <dd>{{ kind.text }}</dd>
          </div>
        </dl>
        <NightLinks :links="page.hero.links" />
      </section>

      <section class="xhow">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.how.title"
          />
          <p>{{ page.how.description }}</p>
        </div>
        <ol class="xsteps">
          <li
            v-for="(item, index) in (page.how.items as { title: string, text: string, sample: string, path: string }[])"
            :key="item.title"
          >
            <div class="txt">
              <b class="n">{{ index + 1 }}</b>
              <h3>{{ item.title }}</h3>
              <NightHtml
                as="p"
                :html="item.text"
              />
            </div>
            <NightCode
              :sample="samples[item.sample]"
              :path="item.path"
              short
            />
          </li>
        </ol>
      </section>

      <section
        id="available"
        class="xlist"
      >
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.available.title"
          />
          <p>{{ page.available.description }}</p>
        </div>
        <div
          v-for="group in groups"
          :key="group.title"
          class="sub"
        >
          <h3>{{ group.title }}</h3>
          <ul class="xcards">
            <ExtCard
              v-for="item in group.items"
              :key="item.slug"
              :item="item"
            />
          </ul>
        </div>
      </section>

      <section class="xbuild">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.build.title"
          />
          <p>{{ page.build.description }}</p>
        </div>
        <ul class="xdocs">
          <li
            v-for="link in page.build.links"
            :key="link.to"
          >
            <SiteNavLink :link="link" />
            <p>{{ link.text }}</p>
          </li>
        </ul>
      </section>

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
              <code>{{ page.closing.command }}</code><NightCopy :text="page.closing.command" />
            </div>
            <NightLinks :links="page.closing.links" />
          </div>
        </div>
      </section>
    </ExtShell>
  </div>
</template>

<style scoped>
/* Extensions & Themes: the shared look is promo.css; these are this page's own parts. */
.xtop {
  padding-top: var(--s5);
}
.xtop h1 {
  max-width: 12em;
}
.xtop > p {
  margin-top: var(--s3);
  font-size: 1.1em;
}
.kinds {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px clamp(32px, var(--vw) * 4, 64px);
  max-width: 60em;
  margin: 40px 0;
}
.kinds > div {
  padding-top: 16px;
  border-top: 1px solid var(--cwa-line-bold);
}
.kinds dt {
  font-weight: 700;
  color: var(--cwa-text);
}
.kinds dd {
  margin: 6px 0 0;
  color: var(--cwa-para);
}

.xsteps {
  display: grid;
  gap: 64px;
}
.xsteps > li {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: start;
  gap: clamp(32px, var(--vw) * 4, 64px);
}
.xsteps .n {
  display: block;
  margin-bottom: 12px;
  font-size: 16px;
  color: var(--cwa-teal);
}
.xsteps p {
  margin-top: 12px;
}

.xcards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.xdocs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px clamp(32px, var(--vw) * 4, 64px);
}
.xdocs a {
  display: inline-block;
  width: fit-content;
  padding: 4px 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--cwa-teal);
  text-decoration: underline;
  text-decoration-color: var(--cwa-teal-deep);
  text-underline-offset: .25em;
}
.xdocs a:hover {
  color: var(--cwa-text);
}
.xdocs p {
  margin-top: 6px;
  font-size: 16px;
  color: var(--cwa-muted);
}
/* The closing pair stacks: the column is narrower than the other pages' */
.end .wrap {
  grid-template-columns: minmax(0, 1fr);
}

@media (max-width: 1080px) {
  .xsteps > li {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
}
@media (max-width: 700px) {
  .xtop {
    padding-top: 40px;
  }
  .kinds,
  .xcards,
  .xdocs {
    grid-template-columns: minmax(0, 1fr);
  }
  .kinds {
    margin: 24px 0;
  }
  .xsteps {
    gap: 56px;
  }
  .xdocs {
    gap: 24px;
  }
  .end .cmd {
    width: 100%;
  }
  .end .cmd code {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
</style>
