import { DOCS_CHANNELS, SITE_ORIGIN } from './docs-versions.ts'

/**
 * Links to other websites open in a new tab (app/plugins/external-links.client.ts). This site is
 * cwa.rocks with or without www, every docs version's own deployment, and the host the page is on.
 */
const OWN_HOSTS = new Set([
  new URL(SITE_ORIGIN).host,
  `www.${new URL(SITE_ORIGIN).host}`,
  ...DOCS_CHANNELS.filter(channel => channel.origin).map(channel => new URL(channel.origin!).host)
])

/** The words a screen reader hears after an external link's own. */
export const NEW_TAB_TEXT = '(opens in a new tab)'

/** True for an absolute http(s) address on another website. Paths, anchors, mailto: and this site's own addresses are false. */
export function isExternalHref(href: string | null | undefined, here?: string) {
  if (!href || !/^(?:https?:)?\/\//i.test(href.trim())) return false
  try {
    const { protocol, host } = new URL(href.trim(), here ?? SITE_ORIGIN)
    if (protocol !== 'http:' && protocol !== 'https:') return false
    return !OWN_HOSTS.has(host) && (!here || host !== new URL(here).host)
  } catch {
    return false
  }
}
