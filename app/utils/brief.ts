/** A feature on the Features page (content/features.yml), the same thing in a client's words, and the developer's note. */
export type Feature = { title: string, text: string, brief?: string, dev?: string, briefOrder?: number }

/**
 * The home page's client brief, from the Features page's own list: how many features there are,
 * and the lines it plays, each with the developer's note. Items with `briefOrder` come first, in that
 * order, then the rest as listed.
 */
export function clientBrief(areas: { items: Feature[] }[]) {
  const features = areas.flatMap(area => area.items)
  const lines = features
    .filter(item => item.brief)
    .map((item, index) => ({ text: item.brief!, dev: item.dev, order: item.briefOrder ?? 1000 + index }))
    .sort((a, b) => a.order - b.order)
    .map(({ text, dev }) => ({ text, dev }))
  return { total: features.length, lines }
}
