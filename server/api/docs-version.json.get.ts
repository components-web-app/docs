import { queryCollection } from '@nuxt/content/server'
import { docsCollection, liveChannels } from '#shared/docs-versions'

/** Every docs page each live version has, by channel id, as plain paths (no version prefix). */
export interface DocsVersionManifest {
  paths: Record<string, string[]>
}

/** /api/docs-version.json, prerendered. The version switcher keeps the reader on the same page when the other version has it. */
export default defineEventHandler(async (event): Promise<DocsVersionManifest> => ({
  paths: Object.fromEntries(await Promise.all(liveChannels().map(async channel => [
    channel.id,
    // Each section's .navigation.yml is in the collection for its sidebar title; it isn't a page
    (await queryCollection(event, docsCollection(channel) as 'docs').where('extension', '=', 'md').select('path').all())
      .map(item => item.path).sort()
  ])))
}))
