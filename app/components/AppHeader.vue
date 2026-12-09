<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'

/**
 * The header on every page, with everything in the same place on all of them (there's a test).
 * On the dark marketing pages it's always dark; elsewhere it follows the colour mode. Below
 * 1120px the links move into a small panel on the right. Docs pages also have the docs menu
 * in the bar, where the sidebar is hidden.
 */
const { data: navigation } = useNuxtData<ContentNavigationItem[]>('navigation')

const route = useRoute()
const { open: searchOpen } = useContentSearch()
const { open: chatOpen } = useDocsChat()
const chatEnabled = useRuntimeConfig().public.chat?.enabled

const isDocsPage = computed(() => isDocsPath(route.path))
// The assistant isn't shown on the quiz, but its place is kept so nothing moves
const canAsk = computed(() => chatEnabled && !/^\/quiz(\/|$)/.test(route.path))

const bar = ref<HTMLElement | null>(null)
const burger = ref<HTMLElement | null>(null)
const panelElement = ref<HTMLElement | null>(null)

// The Built for menu
const builtFor = ref<HTMLElement | null>(null)
const builtForOpen = ref(false)

function builtForLinkElements() {
  return [...(builtFor.value?.querySelectorAll<HTMLElement>('#built-for-menu a') ?? [])]
}
async function onBuiltForKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && builtForOpen.value) {
    builtForOpen.value = false
    builtFor.value?.querySelector('button')?.focus()
    return
  }
  const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
  if (!step) return
  event.preventDefault()
  builtForOpen.value = true
  await nextTick()
  const items = builtForLinkElements()
  const index = items.indexOf(document.activeElement as HTMLElement)
  items[index < 0 ? (step > 0 ? 0 : items.length - 1) : (index + step + items.length) % items.length]?.focus()
}
function onBuiltForBlur(event: FocusEvent) {
  if (event.relatedTarget && !builtFor.value?.contains(event.relatedTarget as Node)) builtForOpen.value = false
}
function onDocumentClick(event: MouseEvent) {
  if (!builtFor.value?.contains(event.target as Node)) builtForOpen.value = false
}

// The panel on the right: the site's links, or the docs menu
const panel = ref<'site' | 'docs' | null>(null)
// What it shows while it slides out
const shown = ref<'site' | 'docs'>('site')
let opener: HTMLElement | null = null

const { scrolled, update } = useSlidingHeader([bar, burger], () => builtForOpen.value || !!panel.value)

function openPanel(which: 'site' | 'docs', event: Event) {
  opener = event.currentTarget as HTMLElement
  shown.value = which
  panel.value = which
}
function closePanel() {
  panel.value = null
}
function toggleSitePanel(event: Event) {
  if (panel.value) closePanel()
  else openPanel('site', event)
}

// While it's open the page behind can't scroll or take focus
function setPage(open: boolean) {
  const html = document.documentElement
  html.style.setProperty('--scrollbar', open ? `${window.innerWidth - html.clientWidth}px` : '0px')
  html.classList.toggle('menu-open', open)
  for (const element of document.querySelectorAll<HTMLElement>('.site-header, main, footer')) element.inert = open
}
watch(panel, async (now) => {
  setPage(!!now)
  update()
  await nextTick()
  if (now) burger.value?.focus({ preventScroll: true })
  else opener?.focus({ preventScroll: true })
})
watch(() => route.fullPath, () => {
  // Following a link puts the focus on the new page, not back on the button
  opener = null
  panel.value = null
  builtForOpen.value = false
})

function onKey(event: KeyboardEvent) {
  if (!panel.value) return
  if (event.key === 'Escape') closePanel()
  if (event.key !== 'Tab' || !panelElement.value) return
  const items = [burger.value!, ...panelElement.value.querySelectorAll<HTMLElement>('a, button')]
    .filter(item => item.offsetParent !== null || item === burger.value)
  const index = items.indexOf(document.activeElement as HTMLElement)
  event.preventDefault()
  items[index < 0 ? 0 : (index + (event.shiftKey ? -1 : 1) + items.length) % items.length]?.focus()
}

let wide: MediaQueryList | undefined
onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  window.addEventListener('keydown', onKey)
  wide = window.matchMedia('(min-width: 1120px)')
  wide.addEventListener('change', closePanel)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  window.removeEventListener('keydown', onKey)
  wide?.removeEventListener('change', closePanel)
  if (panel.value) setPage(false)
})

function search() {
  opener = null
  closePanel()
  searchOpen.value = true
}
function askAi() {
  opener = null
  closePanel()
  chatOpen.value = true
}
</script>

<template>
  <a
    class="skip-link"
    href="#main"
  >Skip to content</a>

  <header
    ref="bar"
    class="site-header"
    :class="{ scrolled }"
  >
    <NuxtLink
      to="/"
      class="logo"
      aria-label="CWA home"
    >
      <!-- In the page, so it's the right colour without JavaScript -->
      <svg
        viewBox="0 0 906 260"
        width="84"
        height="24"
        aria-hidden="true"
      ><path
        transform="translate(-181 -185)"
        fill-rule="evenodd"
        d="M411,232.558892 L311.990506,315.54434 L395.186608,414.582148 C395.083121,414.669432 394.979462,414.756587 394.875631,414.843614 C340.020479,460.820814 258.000365,453.391191 211.678578,398.249085 C165.356791,343.10698 172.27445,261.133586 227.129601,215.156386 C281.984753,169.179186 364.004868,176.608809 410.326654,231.750915 C410.552367,232.019606 410.776815,232.288934 411,232.558892 Z M731,444.98882 L606.047047,318.63887 L482,444.072786 L482,186 L731,186 L731,444.98882 Z M784,445 L935,186 L1087,445 L784,445 Z"
      /></svg>
    </NuxtLink>
    <!-- Documentation versions (shared/docs-versions.ts); hidden while only one is live -->
    <DocsVersionSwitcher class="version" />

    <nav aria-label="Main">
      <div
        ref="builtFor"
        class="built-for"
        @keydown="onBuiltForKey"
        @focusout="onBuiltForBlur"
      >
        <button
          type="button"
          :aria-expanded="builtForOpen"
          aria-controls="built-for-menu"
          @click="builtForOpen = !builtForOpen"
        >
          Built for<svg
            viewBox="0 0 12 8"
            aria-hidden="true"
          ><path d="M1 1.5l5 5 5-5" /></svg>
        </button>
        <div
          v-show="builtForOpen"
          id="built-for-menu"
        >
          <SiteNavLink
            v-for="link in builtForLinks"
            :key="link.to"
            :link="link"
            note
          />
        </div>
      </div>
      <SiteNavLink
        v-for="link in siteLinks"
        :key="link.to"
        :link="link"
      />
    </nav>

    <!-- Left of everything else on the right, so nothing moves on pages without it -->
    <button
      v-if="isDocsPage"
      type="button"
      class="docs-menu"
      aria-label="Docs menu"
      title="Docs menu"
      :aria-expanded="panel === 'docs'"
      aria-controls="site-panel"
      @click="openPanel('docs', $event)"
    >
      <UIcon name="i-heroicons-book-open" />
    </button>

    <div class="buttons">
      <a
        class="main"
        :href="TRY_URL"
        target="_blank"
        rel="noopener"
      >Try it live</a>
      <NuxtLink :to="START_PATH">
        Get started
      </NuxtLink>
    </div>

    <div class="icons">
      <button
        v-if="chatEnabled"
        type="button"
        class="ask"
        :class="{ 'keep-space': !canAsk }"
        aria-label="Ask AI"
        title="Ask AI"
        aria-haspopup="dialog"
        @click="askAi"
      >
        <UIcon name="i-heroicons-sparkles" />
      </button>
      <button
        type="button"
        class="search"
        aria-label="Search the docs"
        title="Search the docs"
        aria-haspopup="dialog"
        @click="search"
      >
        <UIcon name="i-heroicons-magnifying-glass" />
      </button>
      <a
        class="github"
        href="https://github.com/components-web-app/components-web-app"
        target="_blank"
        rel="noopener"
        aria-label="CWA on GitHub"
        title="CWA on GitHub"
      >
        <UIcon name="i-simple-icons-github" />
      </a>
    </div>
  </header>

  <button
    ref="burger"
    type="button"
    class="site-burger"
    :aria-label="panel ? 'Close menu' : 'Open menu'"
    :aria-expanded="!!panel"
    aria-controls="site-panel"
    @click="toggleSitePanel"
  >
    <i /><i /><i />
  </button>

  <div
    class="site-shade"
    @click="closePanel"
  />

  <div
    id="site-panel"
    ref="panelElement"
    class="site-panel"
    :inert="!panel"
  >
    <nav
      v-if="shown === 'site'"
      aria-label="Menu"
    >
      <b id="panel-built-for">Built for</b>
      <div
        class="indent"
        role="group"
        aria-labelledby="panel-built-for"
      >
        <SiteNavLink
          v-for="link in builtForLinks"
          :key="link.to"
          :link="link"
        />
      </div>
      <hr>
      <SiteNavLink
        v-for="link in siteLinks"
        :key="link.to"
        :link="link"
      />
      <hr>
      <div class="buttons">
        <a
          class="main"
          :href="TRY_URL"
          target="_blank"
          rel="noopener"
        >Try it live</a>
        <NuxtLink :to="START_PATH">
          Get started
        </NuxtLink>
      </div>
      <div class="more">
        <button
          v-if="chatEnabled"
          type="button"
          :class="{ 'keep-space': !canAsk }"
          @click="askAi"
        >
          <UIcon name="i-heroicons-sparkles" />Ask AI
        </button>
        <button
          type="button"
          @click="search"
        >
          <UIcon name="i-heroicons-magnifying-glass" />Search
        </button>
        <a
          href="https://github.com/components-web-app/components-web-app"
          target="_blank"
          rel="noopener"
        ><UIcon name="i-simple-icons-github" />GitHub</a>
      </div>
    </nav>
    <nav
      v-else
      aria-label="Docs menu"
      class="docs-tree"
    >
      <!-- default-open opens only the path to the current page -->
      <LazyUContentNavigation
        :navigation="navigation"
        :default-open="true"
      />
    </nav>
    <div
      v-if="shown === 'docs'"
      class="settings"
    >
      <DocsColour />
      <DocsVersionSwitcher />
    </div>
  </div>
</template>
