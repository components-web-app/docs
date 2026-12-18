import { queryCollectionSearchSections } from '@nuxt/content/server'
import { channelPrefix, docsCollection, liveChannels } from '#shared/docs-versions'

/** /api/search/<version>.json: the search index of a docs version that isn't the current one (search.json is). Prerendered. */
export default eventHandler(async (event) => {
  const id = getRouterParam(event, 'version')?.replace(/\.json$/, '')
  const channel = liveChannels().find(channel => channel.id === id)
  if (!channel) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }
  const prefix = channelPrefix(channel)
  const sections = await queryCollectionSearchSections(event, docsCollection(channel) as 'docs')
  return sections
    .filter(section => !section.id.includes('/.navigation'))
    .map(section => ({ ...section, id: `${prefix}${section.id}` }))
})
