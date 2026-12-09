import type { CodeSample } from '#shared/code-samples'

/** The highlighted files from code-samples/. Await it in the page, then pass a sample to <NightCode>. */
export function useCodeSamples() {
  return useFetch<Record<string, CodeSample>>('/api/code-samples.json', {
    key: 'code-samples',
    default: () => ({}),
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
  })
}
