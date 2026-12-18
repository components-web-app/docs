import { SITE_ORIGIN, currentChannel, liveChannels } from '#shared/docs-versions'

/**
 * The version at the site's root (shared/docs-versions.ts), which llms.txt, the sitemap and
 * the chat cover, and the site's absolute URL base.
 */
export function docsSite() {
  const channel = currentChannel()
  const { template, bundle, module } = channel.sources
  return {
    channel,
    siteUrl: SITE_ORIGIN,
    // One line for llms.txt and llms-full.txt, only once there's more than one version
    versionLine: liveChannels().length > 1
      ? `> Documentation version: ${channel.label} (template ${template}, api-components-bundle ${bundle}, @cwa/nuxt ${module}).`
      : undefined
  }
}
