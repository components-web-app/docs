<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { useBreakpoints, breakpointsTailwind } from '@vueuse/core'

const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')

const breakpoints = useBreakpoints(breakpointsTailwind)
const isDesktop = breakpoints.greaterOrEqual('lg')

// After mount we know the real breakpoint; before mount (SSR) we assume desktop
// so the server renders the top sections open — correct for the majority of docs readers.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

// Key only changes when we need to force a remount: mobile client closing the top sections.
// Desktop: key stays 'open' (no remount, no flash).
// Mobile: key changes to 'mobile' on mount, triggering remount with defaultOpen: false.
const topNavKey = computed(() => (!mounted.value || isDesktop.value) ? 'open' : 'mobile')
const topNavDefaultOpen = computed(() => (!mounted.value || isDesktop.value) ? undefined : false)

const { docsPath, switchable } = useDocsChannel()
const isOpenSection = (item: ContentNavigationItem) => ALWAYS_OPEN_ON_DESKTOP.some(p => item.path?.startsWith(docsPath(p)))
const ALWAYS_OPEN_ON_DESKTOP = ['/getting-started', '/guides', '/core-concepts']

// The quiz is a page of its own, not a content file, so it's added at the top of the sidebar here.
const QUIZ_ITEM: ContentNavigationItem = { title: 'Quiz', path: '/quiz', icon: 'i-heroicons-academic-cap' }

const topNavigation = computed<ContentNavigationItem[]>(() => [
  QUIZ_ITEM,
  ...(navigation?.value?.filter(isOpenSection) ?? [])
])

const bottomNavigation = computed<ContentNavigationItem[]>(() =>
  navigation?.value?.filter(item => !isOpenSection(item)) ?? []
)
</script>

<template>
  <UContainer>
    <UPage :ui="{ root: 'lg:grid-cols-[var(--docs-nav)_minmax(0,1fr)] lg:gap-(--docs-gap)', left: 'lg:col-span-1', center: 'lg:col-span-1' }">
      <template #left>
        <UPageAside
          class="docs-aside"
          :ui="{ root: 'lg:pe-3' }"
        >
          <!-- The version sits with the navigation it changes; the docs bar has the search -->
          <template
            v-if="switchable.length > 1"
            #top
          >
            <div class="docs-version">
              <span aria-hidden="true">Version</span>
              <DocsVersionSwitcher
                size="md"
                block
              />
            </div>
          </template>
          <UContentNavigation
            :key="topNavKey"
            variant="link"
            highlight
            :navigation="topNavigation"
            :default-open="topNavDefaultOpen"
          />
          <!-- defaultOpen: true uses isRouteInTree to open only the path to the current page -->
          <UContentNavigation
            variant="link"
            highlight
            :navigation="bottomNavigation"
            :default-open="true"
          />
          <template #bottom>
            <div class="sticky -bottom-8 -mb-8 mt-6 border-t border-(--cwa-line) bg-(--cwa-bg) py-4">
              <DocsColour />
            </div>
          </template>
        </UPageAside>
      </template>

      <slot />
    </UPage>
  </UContainer>
</template>
