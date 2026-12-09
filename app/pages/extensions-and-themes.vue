<script setup lang="ts">
// The copy is in content/extensions-and-themes.yml, the list in content/extensions.yml and the code in code-samples/.
definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/extensions-and-themes')
const { data: samples } = await useCodeSamples()
const { data: list } = await useAsyncData('extensions-list', () => queryCollection('extensions').first())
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

type Kind = 'Theme' | 'Extension'
const groups = computed(() => (['Theme', 'Extension'] as Kind[]).map(type => ({
  type,
  title: type === 'Theme' ? 'Themes' : 'Extensions',
  items: (list.value?.items ?? []).filter(item => item.type === type)
})).filter(group => group.items.length))
</script>

<template>
  <div class="night-page promo">
    <section class="ftop xtop">
      <div class="wrap">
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
      </div>
    </section>

    <section class="xhow">
      <div class="wrap">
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
              <p>{{ item.text }}</p>
            </div>
            <NightCode
              :sample="samples[item.sample]"
              :path="item.path"
              short
            />
          </li>
        </ol>
      </div>
    </section>

    <section
      id="available"
      class="xlist"
    >
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.available.title"
          />
          <p>{{ page.available.description }}</p>
        </div>
        <div
          v-for="group in groups"
          :key="group.type"
          class="sub"
        >
          <h3>{{ group.title }}</h3>
          <ul class="xcards">
            <li
              v-for="item in group.items"
              :key="item.name"
            >
              <span class="kind">{{ item.type }}</span>
              <h4>{{ item.name }}</h4>
              <p>{{ item.text }}</p>
              <dl>
                <dt>Needs</dt>
                <dd>{{ item.needs }}</dd>
              </dl>
              <div class="add">
                <!-- Each word whole, so a line never breaks at a hyphen -->
                <code><template
                  v-for="(word, n) in item.command.split(' ')"
                  :key="n"
                >{{ n ? ' ' : '' }}<span>{{ word }}</span></template></code><NightCopy
                  :text="item.command"
                  :aria-label="`Copy the command that adds ${item.name}`"
                />
              </div>
              <a :href="item.repo">{{ item.name }} on GitHub</a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="xbuild">
      <div class="wrap">
        <div class="pair">
          <div>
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
        </div>
      </div>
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
  </div>
</template>

<style src="~/assets/css/night/code.css"></style>

<style src="~/assets/css/night/promo.css"></style>

<style scoped>
/* Extensions & Themes: the shared look is promo.css; these are this page's own parts. */
.xtop h1 {
  max-width: 12em;
}
.kinds {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px clamp(32px, 4vw, 64px);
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
  gap: clamp(40px, 5vw, 96px);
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
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}
.xcards li {
  display: flex;
  flex-direction: column;
  padding: 32px;
  background: var(--cwa-panel);
  border: 1px solid var(--cwa-line);
  font-size: 17px;
  line-height: 1.5;
}
.xcards .kind {
  font-size: 14px;
  font-weight: 600;
  color: var(--cwa-muted);
}
.xcards h4 {
  margin-top: 8px;
  font-size: 22px;
  line-height: 1.3;
  color: var(--cwa-text);
}
.xcards p {
  margin-top: 8px;
}
.xcards dl {
  margin: 24px 0;
  font-size: 15px;
}
.xcards dt {
  font-weight: 600;
  color: var(--cwa-muted);
}
.xcards dd {
  margin: 4px 0 0;
  color: var(--cwa-para);
}
.xcards a,
.xdocs a {
  width: fit-content;
  color: var(--cwa-teal);
  text-decoration: underline;
  text-decoration-color: var(--cwa-teal-deep);
  text-underline-offset: .25em;
}
.xcards .add {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding: 6px 6px 6px 12px;
  background: var(--cwa-raised);
}
.xcards .add code {
  flex: 1;
  min-width: 0;
  font: 13px/1.5 var(--cwa-mono);
  color: var(--cwa-para);
}
.xcards .add code span {
  white-space: nowrap;
}
.xcards .add :deep(.cb-copy) {
  flex: none;
  min-width: 44px;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid var(--cwa-line-strong);
  background: none;
  font: 600 13px/18px var(--cwa-font);
  color: var(--cwa-muted);
}
.xcards .add :deep(.cb-copy):hover {
  border-color: var(--cwa-line-bold);
  color: var(--cwa-text);
}
.xcards .add :deep(.cb-copy):focus-visible {
  outline: 3px solid var(--cwa-focus);
  outline-offset: 2px;
}
.xcards a {
  padding: 16px 0 4px;
  font-size: 15px;
  font-weight: 600;
}
.xcards a:hover,
.xdocs a:hover {
  color: var(--cwa-text);
}

.xbuild p {
  margin-top: 24px;
}
.xdocs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px clamp(32px, 4vw, 64px);
}
.xdocs a {
  display: inline-block;
  padding: 4px 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}
.xdocs p {
  margin-top: 6px;
  font-size: 16px;
  color: var(--cwa-muted);
}

@media (max-width: 1080px) {
  .xsteps > li {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .xcards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 700px) {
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
  .xcards li {
    padding: 24px;
  }
  .xdocs {
    gap: 24px;
    margin-top: 40px;
  }
  /* The command is longer than the home page's, so it wraps rather than pushing Copy off the screen */
  .end .cmd {
    width: 100%;
  }
  .end .cmd code {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
</style>
