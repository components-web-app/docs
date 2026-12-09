/** Loads a dark marketing page from content/ (the `pages` collection) and sets its title and share card. */
export async function useNightPage(path: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: page } = await useAsyncData<any>(`page-${path}`, () => queryCollection('pages').path(path).first())
  if (!page.value) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
  }
  return page
}
