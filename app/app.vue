<script setup lang="ts">
import VipSlideover from '~/components/VipSlideover.vue'

const { seo } = useAppConfig()
const route = useRoute()
// Each documentation version is its own build, served under its own path on the one origin
// (shared/docs-versions.ts). Only the current version is indexed; the others say noindex.
const { siteUrl: SITE_URL, indexed } = useDocsChannel()
const { baseURL } = useRuntimeConfig().app
const canonicalUrl = computed(() => absoluteUrl(route.path, SITE_URL))

const { data: navigation } = await useAsyncData('navigation', () => queryCollectionNavigation('docs'))
const { data: files } = useLazyFetch('/api/search.json', {
  default: () => [],
  server: false
})

const { isVip } = useVip()
// The docs chat assistant only ships when the build had an Anthropic key (nuxt.config.ts)
const chatEnabled = useRuntimeConfig().public.chat?.enabled
useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    // Under a version's path (/edge), its own copies: app.baseURL ends with /
    { rel: 'icon', href: `${baseURL}favicon.ico` },
    { rel: 'apple-touch-icon', href: `${baseURL}apple-touch-icon-180x180.png` },
    { rel: 'manifest', href: `${baseURL}site.webmanifest` },
    // One URL per page for search engines, without a trailing slash.
    { rel: 'canonical', href: canonicalUrl }
  ],
  htmlAttrs: {
    'lang': 'en',
    'data-vip': isVip.value,
    // The dark look of the marketing pages (assets/css/shell.css)
    'class': computed(() => isNightPath(route.path) ? 'night' : '')
  }
})

useSeoMeta({
  titleTemplate: `%s - ${seo?.siteName}`,
  ogSiteName: seo?.siteName,
  ogUrl: canonicalUrl,
  ogType: 'website',
  ogImage: `${SITE_URL}/social-card-2026-11.png`,
  twitterImage: `${SITE_URL}/social-card-2026-11.png`,
  twitterCard: 'summary_large_image',
  twitterSite: '@cwa_rocks',
  themeColor: '#000000',
  robots: indexed ? undefined : 'noindex, follow'
})

// Structured data for the home page: who publishes the site, and the site itself.
useHead({
  script: computed(() => route.path === '/'
    ? [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${SITE_URL}/#organization`,
              'name': seo?.siteName,
              'url': SITE_URL,
              'logo': `${SITE_URL}/icon.png`,
              'sameAs': [
                'https://github.com/components-web-app',
                'https://x.com/cwa_rocks',
                'https://www.instagram.com/cwa.rocks'
              ]
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              'name': seo?.siteName,
              'url': SITE_URL,
              'publisher': { '@id': `${SITE_URL}/#organization` }
            },
            {
              '@type': 'SoftwareSourceCode',
              'name': seo?.siteName,
              'url': SITE_URL,
              'codeRepository': 'https://github.com/components-web-app/components-web-app',
              'programmingLanguage': ['PHP', 'TypeScript', 'Vue'],
              'author': { '@id': `${SITE_URL}/#organization` }
            }
          ]
        })
      }]
    : [])
})

provide('navigation', navigation)
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator />

    <AppHeader />

    <UMain
      id="main"
      tabindex="-1"
    >
      <NuxtLayout>
        <NuxtPage :is-vip="isVip" />
      </NuxtLayout>
    </UMain>

    <AppFooter :is-vip="isVip" />

    <ClientOnly>
      <LazyUContentSearch
        :files="files"
        :navigation="navigation"
      />
      <LazyDocsChat v-if="chatEnabled" />
    </ClientOnly>

    <VipSlideover v-if="isVip" />
  </UApp>
</template>
