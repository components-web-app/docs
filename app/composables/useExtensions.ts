/** The themes and extensions in content/extensions.yml, for /extensions-and-themes and its pages. */
export function useExtensions() {
  return useAsyncData('extensions-list', async () => (await queryCollection('extensions').first())?.items ?? [], { default: () => [] })
}

export type ExtensionItem = Awaited<ReturnType<typeof useExtensions>>['data']['value'][number]

export const EXTENSIONS_PATH = '/extensions-and-themes'
