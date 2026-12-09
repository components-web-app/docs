export type SiteLink = {
  label: string
  to: string
  /** The line under a Built for page in the header's menu. */
  note?: string
  target?: string
}

/** The Built for menu: header, phone menu and footer. */
export const builtForLinks: SiteLink[] = [
  { label: 'Developers', to: '/built-for/developers', note: 'One PHP class and one Vue file' },
  { label: 'Agencies', to: '/built-for/agencies', note: 'Sites your clients can edit themselves' },
  { label: 'Content managers', to: '/built-for/content-managers', note: 'Edit the real page, then publish' }
]

/** The rest of the main navigation, the same on every page. */
export const siteLinks: SiteLink[] = [
  { label: 'Features', to: '/features' },
  { label: 'Compare', to: '/compare' },
  { label: 'Docs', to: '/getting-started' }
]

/** Demo sites: the choice of both, the cheese shop, and the playground (which the docs link to). */
export const TRY_URL = 'https://trycwa.com/'
export const CHEESE_SHOP_URL = 'https://trycwa.com/start/cheese-shop'
export const PLAYGROUND_URL = 'https://trycwa.com/start'

/** Links in content/*.yml name a demo instead of its address: `to: demo` or `to: demo:cheese-shop`. */
const DEMOS: Record<string, string> = { 'demo': TRY_URL, 'demo:cheese-shop': CHEESE_SHOP_URL }
export const linkTo = (to: string) => DEMOS[to] ?? to

export const START_PATH = '/getting-started'

/** Pages with the site's dark look, whatever colour the visitor chose for the docs. */
export function isNightPath(path: string) {
  const clean = path.replace(/\/+$/, '') || '/'
  return clean === '/' || clean === '/features' || clean.startsWith('/built-for/')
}

/** Docs pages have the docs menu: not the marketing pages, the comparison, privacy or the quiz. */
export function isDocsPath(path: string) {
  const clean = path.replace(/\/+$/, '') || '/'
  return !isNightPath(clean) && !['/compare', '/privacy'].includes(clean) && !/^\/quiz(\/|$)/.test(clean)
}

/** `<siteUrl><path>` without a trailing slash (except the home page). Pass `useDocsChannel().siteUrl`, which includes the version's path. */
export function absoluteUrl(path: string, siteUrl: string) {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path
  return `${siteUrl}${clean}`
}

/** Real sites built with CWA. Pictures: images/built-for/site-<id>.webp and clips/screen-<id>-*.webp. */
export const realSites = [
  { id: 'donshub', name: 'Dons Hub', url: 'https://donshub.com' },
  { id: '5980bc', name: '5980bc', url: 'https://5980bc.com' },
  { id: 'smokinginengland', name: 'Smoking in England', url: 'https://smokinginengland.info' },
  { id: 'srnte', name: 'SRNT-E', url: 'https://srnt-e.org' },
  { id: 'cymrukitchens', name: 'Cymru Kitchens', url: 'https://cymrukitchens.com' }
]
