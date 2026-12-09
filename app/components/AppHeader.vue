<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'

/**
 * The header on every page, with everything in the same place on all of them (there's a test).
 * On the dark marketing pages it's always dark; elsewhere it follows the colour mode. Below
 * 1120px the links move into a small panel on the right, which on docs pages starts with the
 * docs' own menu where the sidebar is hidden.
 */
const { data: navigation } = useNuxtData<ContentNavigationItem[]>('navigation')

const route = useRoute()
const { open: searchOpen } = useContentSearch()
const { open: chatOpen } = useDocsChat()
const chatEnabled = useRuntimeConfig().public.chat?.enabled

const isDocsPage = computed(() => isDocsPath(route.path))
const isQuiz = computed(() => /^\/quiz(\/|$)/.test(route.path))

/*
 * Trial: two headers for the docs, to choose between. `?bar=docs` shows the docs bar (search,
 * the docs' sections, the site's pages in one small menu), `?bar=site` the site's bar. The
 * choice is kept in this browser, and the switch at the bottom left changes it.
 */
const BAR_KEY = 'cwa-header-trial'
const barChoice = useState<'site' | 'docs'>('header-trial', () => route.query.bar === 'docs' ? 'docs' : 'site')
onMounted(() => {
  const asked = route.query.bar
  try {
    if (asked === 'docs' || asked === 'site') localStorage.setItem(BAR_KEY, asked)
    else if (localStorage.getItem(BAR_KEY) === 'docs') barChoice.value = 'docs'
  } catch {
    // storage unavailable: the query decides
  }
})
function chooseBar(choice: 'site' | 'docs') {
  barChoice.value = choice
  try {
    localStorage.setItem(BAR_KEY, choice)
  } catch {
    // storage unavailable
  }
}
const docsBar = computed(() => barChoice.value === 'docs' && (isDocsPage.value || isQuiz.value))

/** The docs' main sections, for the docs bar */
const docsSections = [
  { label: 'Getting started', to: '/getting-started' },
  { label: 'Guides', to: '/guides' },
  { label: 'Core concepts', to: '/core-concepts' },
  { label: 'API', to: '/api' },
  { label: 'Nuxt module', to: '/nuxt-module' },
  { label: 'Deployment', to: '/deployment' }
]
// The docs bar has the search, so the sidebar's goes
useHead({ htmlAttrs: { class: computed(() => docsBar.value ? 'with-docs-bar' : '') } })
const inSection = (to: string) => route.path === to || route.path.startsWith(`${to}/`)
// The assistant isn't shown on the quiz, but its place is kept so nothing moves
const canAsk = computed(() => chatEnabled && !/^\/quiz(\/|$)/.test(route.path))

const bar = ref<HTMLElement | null>(null)
const burger = ref<HTMLElement | null>(null)
const panelElement = ref<HTMLElement | null>(null)

/*
 * The header's menus. A click opens and closes one; on a wide screen a mouse resting on its
 * name opens it after a moment, and leaving closes it again unless it was clicked. Escape
 * closes it and puts the focus back on its button; the arrow keys move through its links.
 */
const openMenu = ref<string | null>(null)
let openedByHover = false
let hoverTimer: ReturnType<typeof setTimeout> | undefined

function toggleMenu(id: string) {
  clearTimeout(hoverTimer)
  if (openMenu.value === id && !openedByHover) openMenu.value = null
  else openMenu.value = id
  openedByHover = false
}
function hoverIn(id: string, event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(hoverTimer)
  if (openMenu.value === id) return
  hoverTimer = setTimeout(() => {
    openMenu.value = id
    openedByHover = true
  }, openMenu.value ? 0 : 200)
}
function hoverOut(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(hoverTimer)
  if (!openedByHover) return
  hoverTimer = setTimeout(() => openMenu.value = null, 300)
}
function closeMenu() {
  clearTimeout(hoverTimer)
  openMenu.value = null
}
async function onMenuKey(id: string, event: KeyboardEvent) {
  const holder = event.currentTarget as HTMLElement
  if (event.key === 'Escape' && openMenu.value === id) {
    closeMenu()
    holder.querySelector('button')?.focus()
    return
  }
  const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
  if (!step) return
  event.preventDefault()
  openMenu.value = id
  openedByHover = false
  await nextTick()
  const items = [...holder.querySelectorAll<HTMLElement>('.menu-panel a')]
  const index = items.indexOf(document.activeElement as HTMLElement)
  items[index < 0 ? (step > 0 ? 0 : items.length - 1) : (index + step + items.length) % items.length]?.focus()
}
function onMenuBlur(event: FocusEvent) {
  const holder = event.currentTarget as HTMLElement
  if (event.relatedTarget && !holder.contains(event.relatedTarget as Node)) closeMenu()
}
function onDocumentClick(event: MouseEvent) {
  if (!(event.target as Element).closest?.('.menu')) closeMenu()
}

// The panel on the right: on docs pages the docs, then the site's links
const panel = ref<'site' | null>(null)
let opener: HTMLElement | null = null

const { scrolled, update } = useSlidingHeader([bar, burger], () => !!openMenu.value || !!panel.value)

function openPanel(event: Event) {
  opener = event.currentTarget as HTMLElement
  panel.value = 'site'
}
function closePanel() {
  panel.value = null
}
function toggleSitePanel(event: Event) {
  if (panel.value) closePanel()
  else openPanel(event)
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
  closeMenu()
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
    :class="{ scrolled, 'docs-bar': docsBar }"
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
    <template v-if="docsBar">
      <div
        class="menu site-menu"
        @keydown="onMenuKey('site', $event)"
        @focusout="onMenuBlur"
        @pointerenter="hoverIn('site', $event)"
        @pointerleave="hoverOut"
      >
        <button
          type="button"
          :aria-expanded="openMenu === 'site'"
          aria-controls="menu-site"
          aria-label="The CWA site"
          @click="toggleMenu('site')"
        >
          cwa.rocks<svg
            viewBox="0 0 12 8"
            aria-hidden="true"
          ><path d="M1 1.5l5 5 5-5" /></svg>
        </button>
        <SiteMenuPanel
          v-show="openMenu === 'site'"
          id="menu-site"
          :menu="siteMenu"
        />
      </div>
      <DocsVersionSwitcher class="version" />

      <button
        type="button"
        class="docs-search"
        aria-label="Search the docs"
        aria-haspopup="dialog"
        @click="search"
      >
        <UIcon name="i-heroicons-magnifying-glass" />
        <span class="label">Search the docs</span>
        <kbd>⌘K</kbd>
      </button>

      <nav
        aria-label="Docs sections"
        class="sections"
      >
        <NuxtLink
          v-for="section in docsSections"
          :key="section.to"
          :to="section.to"
          :class="{ here: inSection(section.to) }"
          :aria-current="inSection(section.to) ? 'true' : undefined"
        >
          {{ section.label }}
        </NuxtLink>
      </nav>

      <div class="icons">
        <button
          v-if="chatEnabled"
          type="button"
          class="ask"
          :class="{ 'keep-space': !canAsk }"
          aria-haspopup="dialog"
          @click="askAi"
        >
          <UIcon name="i-heroicons-sparkles" /><span>Ask AI</span>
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
    </template>
    <template v-else>
      <!-- Documentation versions (shared/docs-versions.ts); hidden while only one is live -->
      <DocsVersionSwitcher class="version" />

      <nav aria-label="Main">
        <div
          v-for="menu in headerMenus"
          :key="menu.id"
          class="menu"
          @keydown="onMenuKey(menu.id, $event)"
          @focusout="onMenuBlur"
          @pointerenter="hoverIn(menu.id, $event)"
          @pointerleave="hoverOut"
        >
          <button
            type="button"
            :aria-expanded="openMenu === menu.id"
            :aria-controls="`menu-${menu.id}`"
            @click="toggleMenu(menu.id)"
          >
            {{ menu.label }}<svg
              viewBox="0 0 12 8"
              aria-hidden="true"
            ><path d="M1 1.5l5 5 5-5" /></svg>
          </button>
          <SiteMenuPanel
            v-show="openMenu === menu.id"
            :id="`menu-${menu.id}`"
            :menu="menu"
          />
        </div>
      </nav>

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
    </template>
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
    v-if="isDocsPage || isQuiz"
    class="bar-trial"
    role="group"
    aria-label="Header to try"
  >
    <button
      type="button"
      :aria-pressed="barChoice === 'site'"
      @click="chooseBar('site')"
    >
      A: site bar
    </button>
    <button
      type="button"
      :aria-pressed="barChoice === 'docs'"
      @click="chooseBar('docs')"
    >
      B: docs bar
    </button>
  </div>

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
    <!-- Keeps the menu clear of the close button as it scrolls -->
    <div class="panel-top" />
    <nav
      v-if="isDocsPage"
      aria-label="Docs"
      class="docs-tree"
    >
      <!-- default-open opens only the path to the current page -->
      <LazyUContentNavigation
        variant="link"
        highlight
        :navigation="navigation"
        :default-open="true"
      />
    </nav>
    <nav
      aria-label="Menu"
      class="panel-menus"
    >
      <SiteMenuPanel
        v-for="menu in headerMenus"
        :key="menu.id"
        :menu="menu"
        phone
      />
    </nav>
    <div
      v-if="isDocsPage"
      class="settings"
    >
      <DocsColour />
      <DocsVersionSwitcher />
    </div>
    <div class="panel-foot">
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
    </div>
  </div>
</template>
