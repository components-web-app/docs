import type { ContentNavigationItem } from '@nuxt/content'
import {
  SITE_ORIGIN,
  channelPrefix,
  currentChannel,
  docsCollection,
  liveChannels,
  splitVersionPath,
  versionPath,
  type DocsChannel
} from '#shared/docs-versions'
import type { DocsVersionManifest } from '~~/server/api/docs-version.json.get'

/** The documentation version of the page being read, and the others (shared/docs-versions.ts). */
export function useDocsChannel() {
  const route = useRoute()
  const channel = computed(() => splitVersionPath(route.path).channel)
  /** The page's path without the version's prefix, as it is in the content. */
  const plainPath = computed(() => splitVersionPath(route.path).path)
  const current = currentChannel()
  const switchable = liveChannels()
  // Only the current version is indexed by search engines
  const indexed = computed(() => channel.value.id === current.id)

  /** A plain docs path on the version being read: `/api` is `/edge/api` on an edge page. */
  const docsPath = (path: string) => versionPath(path, channel.value)

  /** This page on another version, or that version's Getting Started when it doesn't have it. */
  async function urlOn(target: DocsChannel) {
    const path = plainPath.value.length > 1 ? plainPath.value.replace(/\/+$/, '') : plainPath.value
    const start = versionPath('/getting-started', target)
    try {
      const { paths } = await $fetch<DocsVersionManifest>('/api/docs-version.json', { timeout: 3000 })
      return paths[target.id]?.includes(path) ? `${versionPath(path, target)}${route.hash}` : start
    } catch {
      return start
    }
  }

  return { channel, plainPath, current, switchable, indexed, siteUrl: SITE_ORIGIN, docsPath, urlOn }
}

/** The docs menu of the version being read, with the version's prefix on every path. */
export function useDocsNavigation() {
  const { channel } = useDocsChannel()
  const withPrefix = (items: ContentNavigationItem[], prefix: string): ContentNavigationItem[] => items.map(item => ({
    ...item,
    path: `${prefix}${item.path}`,
    ...(item.children ? { children: withPrefix(item.children, prefix) } : {})
  }))
  return useAsyncData(() => `navigation-${channel.value.id}`, async () => {
    const target = channel.value
    const items = await queryCollectionNavigation(docsCollection(target) as 'docs')
    const prefix = channelPrefix(target)
    return prefix ? withPrefix(items, prefix) : items
  })
}

/** The search index of the version being read. */
export function useDocsSearch() {
  const { channel, indexed } = useDocsChannel()
  return useLazyFetch(() => indexed.value ? '/api/search.json' : `/api/search/${channel.value.id}.json`, {
    default: () => [],
    server: false
  })
}
