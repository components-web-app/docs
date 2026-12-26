<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { findPageBreadcrumb, findPageHeadline } from '@nuxt/content/utils'
import { withoutTrailingSlash } from 'ufo'
import { docsCollection, versionPath } from '#shared/docs-versions'

definePageMeta({
  layout: 'docs',
  scrollToTop: true
})

const route = useRoute()
const { toc, seo } = useAppConfig()
const { siteUrl, channel, plainPath, docsPath, indexed } = useDocsChannel()
const version = channel.value
const collection = docsCollection(version) as 'docs'

const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { data: page } = await useAsyncData<any>(route.path, async () => {
  const found = await queryCollection(collection).path(plainPath.value).first()
  return found && {
    ...found,
    path: versionPath(found.path, version),
    links: found.links?.map(link => typeof link.to === 'string' ? { ...link, to: versionPath(link.to, version) } : link),
    body: { ...found.body, value: versionBody(found.body.value, version) }
  }
})
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const { data: surround } = await useAsyncData(`${route.path}-surround`, async () =>
  (await queryCollectionItemSurroundings(collection, withoutTrailingSlash(plainPath.value), {
    fields: ['title', 'description']
  })).map(item => item && { ...item, path: versionPath(item.path, version) })
)

useSeoMeta({
  title: page.value.title,
  ogTitle: `${page.value.title} - ${seo?.siteName}`,
  description: page.value.description,
  ogDescription: page.value.description
})

// Other versions aren't indexed, so they use the site's own card and the build draws one per page only once
if (indexed.value) {
  defineOgImage('Docs.satori', {
    title: page.value.title,
    description: page.value.description
  })
}

const headline = computed(() => findPageHeadline(navigation?.value, page.value?.path))

// The parent pages, shown above the title. Folders with no page of their own (`page: false`) have no link.
const breadcrumb = computed(() => findPageBreadcrumb(navigation?.value, page.value?.path))

// The page as markdown for AI agents, on the current version only (server/middleware/agent-markdown.ts)
// The build writes the copy because the page names it here.
if (indexed.value && page.value?.path) {
  prerenderRoutes(`${page.value.path}.md`)
}
useHead({
  link: computed(() => indexed.value && page.value?.path
    ? [{ rel: 'alternate', type: 'text/markdown', href: `${siteUrl}${page.value.path}.md` }]
    : [])
})

// Breadcrumb structured data: the parent pages, then this page. Folders with no page
// of their own (`page: false`) are left out, because their URL doesn't exist.
useHead({
  script: computed(() => {
    const trail = [
      ...findPageBreadcrumb(navigation?.value, page.value?.path)
        .filter(item => item.page !== false)
        .map(item => ({ title: item.title, path: item.path })),
      { title: page.value?.title, path: page.value?.path }
    ]
    return [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': trail.map((item, index) => ({
          '@type': 'ListItem',
          'position': index + 1,
          'name': item.title,
          'item': absoluteUrl(item.path, siteUrl)
        }))
      })
    }]
  })
})

// The prerelease notice is shown until the reader dismisses it. The choice is kept in this
// browser only; storage can be unavailable (private windows), so every access is guarded.
const PRERELEASE_NOTICE_KEY = 'cwa-docs-beta-notice-dismissed'
const showPrereleaseNotice = ref(true)
onMounted(() => {
  try {
    if (localStorage.getItem(PRERELEASE_NOTICE_KEY) === '1') {
      showPrereleaseNotice.value = false
    }
  } catch {
    // storage unavailable: keep showing the notice
  }
})
function dismissPrereleaseNotice(open: boolean) {
  if (open) {
    return
  }
  showPrereleaseNotice.value = false
  try {
    localStorage.setItem(PRERELEASE_NOTICE_KEY, '1')
  } catch {
    // storage unavailable: the notice comes back on the next page load
  }
}

const links = computed(() => [toc?.bottom?.edit && {
  icon: 'i-heroicons-pencil-square',
  label: 'Edit this page',
  // Edit on this version's own branch (shared/docs-versions.ts)
  to: `${toc.bottom.edit}/${channel.value.branch}/content/${page?.value?.stem}.md`,
  target: '_blank'
}, ...(toc?.bottom?.links || [])].filter(Boolean))

// The page is centred between the sidebar and the table of contents on a very wide screen.
const pageUi = computed(() => page.value?.toc !== false
  ? { root: 'lg:grid-cols-[minmax(0,1fr)_var(--docs-toc)] lg:gap-(--docs-gap)', center: 'lg:col-span-1 w-full max-w-[50rem] lg:mx-auto', right: 'lg:col-span-1 docs-toc' }
  : { root: 'lg:grid-cols-1', center: 'lg:col-span-1 w-full max-w-[50rem] lg:mx-auto' })
</script>

<template>
  <UPage :ui="pageUi">
    <DocsChannelNotice class="mt-6" />

    <UAlert
      v-if="showPrereleaseNotice"
      icon="i-heroicons-beaker"
      color="warning"
      variant="subtle"
      close
      class="mt-6 docs-notice"
      :ui="{ root: 'py-2.5 px-4 border-0 border-s-2 border-(--cwa-warn) bg-(--cwa-warn-bg)', title: 'text-sm/6 font-normal text-(--cwa-para)', icon: 'size-4 mt-1 text-(--cwa-warn)', close: 'text-(--cwa-muted)' }"
      @update:open="dismissPrereleaseNotice"
    >
      <template #title>
        CWA 2 is in beta, and we’re proud of it: it already runs live websites. We’re polishing it for 2.0.0, so if something doesn’t work as you’d expect, report it on GitHub. <NuxtLink
          to="https://github.com/components-web-app/components-web-app/issues"
          class="underline underline-offset-[.22em] text-(--cwa-teal) decoration-(--cwa-link-line)"
        >Report a bug</NuxtLink> · <NuxtLink
          :to="docsPath('/getting-started/releases#versions-and-support')"
          class="underline underline-offset-[.22em] text-(--cwa-teal) decoration-(--cwa-link-line)"
        >Versions and support</NuxtLink>
      </template>
    </UAlert>

    <UPageHeader
      :title="page.title"
      :description="page.description"
      :links="page.links"
    >
      <template #headline>
        <div class="flex flex-col items-start gap-1.5">
          <UBadge
            v-if="page.badge"
            :label="page.badge.label"
            :color="page.badge.color || 'warning'"
            :variant="page.badge.variant || 'solid'"
            size="sm"
          />
          <nav
            v-if="breadcrumb.length"
            aria-label="Breadcrumb"
            class="docs-crumbs"
          >
            <ol>
              <li
                v-for="item in breadcrumb"
                :key="item.path"
              >
                <span v-if="item.page === false">{{ item.title }}</span>
                <ULink
                  v-else
                  :to="item.path"
                >
                  {{ item.title }}
                </ULink>
              </li>
            </ol>
          </nav>
          <span v-else-if="headline">{{ headline }}</span>
        </div>
      </template>
    </UPageHeader>

    <UPageBody
      prose
      class="docs-prose"
    >
      <ContentRenderer
        v-if="page.body"
        :value="page"
      />

      <hr v-if="surround?.length">

      <UContentSurround :surround="surround" />
    </UPageBody>

    <template
      v-if="page.toc !== false"
      #right
    >
      <UContentToc
        :title="toc?.title"
        :links="page.body?.toc?.links"
      >
        <template
          v-if="toc?.bottom"
          #bottom
        >
          <div
            class="hidden lg:block space-y-6"
            :class="{ '!mt-6': page.body?.toc?.links?.length }"
          >
            <USeparator
              v-if="page.body?.toc?.links?.length"
            />

            <UPageLinks
              :title="toc.bottom.title"
              :links="links"
            />
          </div>
        </template>
      </UContentToc>
    </template>
  </UPage>
</template>
