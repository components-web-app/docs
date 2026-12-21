/**
 * The documentation versions ("channels"). This file is the single source: the content
 * collections (content.config.ts), the app (version switcher, notices, links) and the server
 * routes all read it. See VERSIONS.md.
 *
 * One build of `main` makes the whole site. `main` holds the site itself, the marketing pages,
 * the quiz and edge's docs; each release line's markdown and images are read from its own
 * branch (shared/docs-sources.ts). The path says which version a docs page is: the current
 * release line at the root (`/getting-started/...`), edge under `/edge/...`, older lines
 * under `/2.0/...`.
 *
 * In content and in the collections every path is the plain one (`/api/routes`). The app adds
 * the version's prefix when it shows a page, so a release branch needs no edits when its line
 * stops being the current one.
 */

export type DocsChannelKind = 'edge' | 'release'

export interface DocsChannel {
  /** Stable id, also the path prefix when the channel isn't current: `edge`, `2.0`, `2.1`... */
  id: string
  kind: DocsChannelKind
  /** Shown in the switcher. Change it (not the id) as a line moves from alpha to beta to 2.0.0. */
  label: string
  /** The docs git branch the channel's markdown is read from: `main` for edge, the line (`2.0`) otherwise. */
  branch: string
  /** False until its branch exists. Channels that aren't live are left out everywhere. */
  live: boolean
  /** What the channel documents. */
  sources: {
    template: string
    bundle: string
    module: string
  }
}

/** The site's origin. Every version is served here. */
export const SITE_ORIGIN = 'https://cwa.rocks'

export const DOCS_CHANNELS: DocsChannel[] = [
  {
    id: 'edge',
    kind: 'edge',
    label: 'Edge',
    branch: 'main',
    live: true,
    sources: {
      template: 'main',
      bundle: 'main',
      module: 'dev'
    }
  },
  {
    id: '2.0',
    kind: 'release',
    label: '2.0.0-alpha.45',
    branch: '2.0',
    // Set to true once the `2.0` branch exists (VERSIONS.md › Turning on the 2.0 line).
    live: false,
    sources: {
      template: '2.0.0-alpha.45',
      bundle: '2.0.0-alpha.34',
      module: '2.0.0-alpha.25'
    }
  }
]

export function findChannel(id: string | undefined | null, channels: DocsChannel[] = DOCS_CHANNELS): DocsChannel | undefined {
  return channels.find(channel => channel.id === id)
}

function compareLines(a: string, b: string) {
  const [aMajor = 0, aMinor = 0] = a.split('.').map(Number)
  const [bMajor = 0, bMinor = 0] = b.split('.').map(Number)
  return aMajor - bMajor || aMinor - bMinor
}

/**
 * The current version: the newest live release line, or edge while there's none. It's
 * served at the root of cwa.rocks and it's the only version search engines index.
 */
export function currentChannel(channels: DocsChannel[] = DOCS_CHANNELS): DocsChannel {
  const releases = channels.filter(channel => channel.kind === 'release' && channel.live)
  releases.sort((a, b) => compareLines(b.id, a.id))
  return releases[0] ?? channels.find(channel => channel.kind === 'edge')!
}

/** The path prefix a channel is served under: '' for the current version, `/<id>` otherwise. */
export function channelPrefix(channel: DocsChannel, channels: DocsChannel[] = DOCS_CHANNELS): string {
  return currentChannel(channels).id === channel.id ? '' : `/${channel.id}`
}

/** Channels to offer in the switcher: edge, then release lines newest first. */
export function liveChannels(channels: DocsChannel[] = DOCS_CHANNELS): DocsChannel[] {
  return channels
    .filter(channel => channel.live)
    .sort((a, b) => a.kind === b.kind ? compareLines(b.id, a.id) : (a.kind === 'edge' ? -1 : 1))
}

/** The top-level folders of the docs: the only paths that have versions. Everything else is one page for all of them. */
const DOCS_SECTIONS = ['getting-started', 'core-concepts', 'guides', 'api', 'nuxt-module', 'extending-the-cwa', 'deployment']

/** True for a plain path (no version prefix) in the docs, such as `/api/routes#paths`. */
export function isDocsSection(path: string): boolean {
  return DOCS_SECTIONS.includes(path.match(/^\/([^/?#]+)/)?.[1] ?? '')
}

/** Which version a URL's path belongs to, and the path without the prefix. Pages outside the docs belong to the current one. */
export function splitVersionPath(path: string): { channel: DocsChannel, path: string } {
  for (const channel of liveChannels()) {
    const prefix = channelPrefix(channel)
    if (prefix && (path === prefix || path.startsWith(`${prefix}/`))) {
      return { channel, path: path.slice(prefix.length) || '/' }
    }
  }
  return { channel: currentChannel(), path }
}

/** A plain path on this version: docs paths get its prefix, everything else is left alone. */
export function versionPath(path: string, channel: DocsChannel): string {
  return isDocsSection(path) ? `${channelPrefix(channel)}${path}` : path
}

/** The content collection of a version. The current one is `docs`, which the quiz, chat, sitemap and llms.txt use. */
export function docsCollection(channel: DocsChannel): string {
  return currentChannel().id === channel.id ? 'docs' : `docs_${channel.id.replace(/\W/g, '_')}`
}

/** Where a release branch's images are served: each version keeps its own, under public/. */
export function docsImagesBase(channel: DocsChannel): string {
  return channel.kind === 'edge' ? '' : `/_docs/${channel.id}`
}

/**
 * Vercel routes for addresses that aren't pages. The current release's own path (`/2.0/...`)
 * redirects to the root while it's current, so a link that names the version keeps working when
 * a newer line takes over; temporary (307), because the path is served again then. It never
 * starts with a slash after that, so it can't name a host. Another version's bare prefix
 * (`/edge`) goes to its Getting Started.
 */
export function versionRedirects() {
  const current = currentChannel()
  const escape = (id: string) => id.replace(/\./g, '\\.')
  return [
    ...(current.kind === 'release'
      ? [{ src: `^/${escape(current.id)}(?:/+([^/\\\\].*)?)?$`, status: 307, headers: { Location: '/$1' } }]
      : []),
    ...liveChannels().filter(channel => channelPrefix(channel)).map(channel => ({
      src: `^/${escape(channel.id)}/?$`,
      status: 307,
      headers: { Location: `/${channel.id}/getting-started` }
    }))
  ]
}

/**
 * Vercel's own addresses for the live site answer with a whole copy of it, and search engines
 * and assistants found the docs there. Each page goes to the same one on the real domain.
 * Previews have other hosts, so they aren't redirected.
 */
const VERCEL_HOSTS = ['cwa-docs-silverback-web-apps.vercel.app']

export function vercelHostRedirects() {
  return VERCEL_HOSTS.map(value => ({
    src: '^/(.*)$',
    has: [{ type: 'host' as const, value }],
    status: 308,
    headers: { Location: `${SITE_ORIGIN}/$1` }
  }))
}
