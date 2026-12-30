<script setup lang="ts">
const { seo } = useAppConfig()
const route = useRoute()
// Each documentation version has its own path (shared/docs-versions.ts). Only the current one
// is indexed; the others say noindex.
const { siteUrl: SITE_URL, indexed } = useDocsChannel()
const { baseURL } = useRuntimeConfig().app
const canonicalUrl = computed(() => absoluteUrl(route.path, SITE_URL))

const { data: navigation } = await useDocsNavigation()
const { data: files } = useDocsSearch()

// The docs chat assistant only ships when the build had an Anthropic key (nuxt.config.ts)
const chatEnabled = useRuntimeConfig().public.chat?.enabled
useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: `${baseURL}favicon.ico` },
    { rel: 'apple-touch-icon', href: `${baseURL}apple-touch-icon-180x180.png` },
    { rel: 'manifest', href: `${baseURL}site.webmanifest` },
    // The index of the docs for AI agents (server/routes/llms.txt.ts)
    { rel: 'alternate', type: 'text/plain', title: 'llms.txt', href: `${SITE_URL}/llms.txt` },
    // One URL per page for search engines, without a trailing slash.
    { rel: 'canonical', href: canonicalUrl }
  ],
  htmlAttrs: {
    lang: 'en',
    // The dark look of the marketing pages (assets/css/shell.css)
    class: computed(() => isNightPath(route.path) ? 'night' : '')
  }
})

useSeoMeta({
  titleTemplate: `%s - ${seo?.siteName}`,
  ogSiteName: seo?.siteName,
  ogUrl: canonicalUrl,
  ogType: 'website',
  ogImage: `${SITE_URL}/social-card-2026-12.png`,
  twitterImage: `${SITE_URL}/social-card-2026-12.png`,
  twitterCard: 'summary_large_image',
  twitterSite: '@cwa_rocks',
  themeColor: '#000000',
  robots: () => indexed.value ? undefined : 'noindex, follow'
})

// Structured data for the home page: who publishes the site, and the site itself, under the
// full name with CWA as its alternate, so search engines tie both to cwa.rocks.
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
              'name': 'Components Web App',
              'alternateName': 'CWA',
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
              'name': 'Components Web App',
              'alternateName': 'CWA',
              'url': SITE_URL,
              'publisher': { '@id': `${SITE_URL}/#organization` }
            },
            {
              '@type': 'SoftwareSourceCode',
              'name': 'Components Web App',
              'alternateName': 'CWA',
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
        <NuxtPage />
      </NuxtLayout>
    </UMain>

    <AppFooter />

    <ClientOnly>
      <LazyUContentSearch
        :files="files"
        :navigation="navigation"
      />
      <LazyDocsChat v-if="chatEnabled" />
    </ClientOnly>
  </UApp>
</template>
