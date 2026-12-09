import { COMPARISON_PRODUCTS } from './comparison'

export type SiteLink = {
  label: string
  to: string
  /** The line under a Built for page in the header's menu. */
  note?: string
  target?: string
}

/** The Built for menu: header, phone menu and footer. */
export const builtForLinks: SiteLink[] = [
  { label: 'Developers', to: '/built-for/developers', note: 'Make the components in PHP and Vue' },
  { label: 'Agencies', to: '/built-for/agencies', note: 'Hand over a site your clients can edit' },
  { label: 'Content managers', to: '/built-for/content-managers', note: 'Change your website by clicking on it and typing' }
]

/** The rest of the main navigation, the same on every page. */
export const siteLinks: SiteLink[] = [
  { label: 'Features', to: '/features' },
  { label: 'Compare', to: '/compare' },
  { label: 'Docs', to: '/getting-started' }
]

/** One link in the header's menus: an icon, the page's name and one line from its own copy. */
export type MenuItem = SiteLink & { icon: string, note: string }
export type MenuGroup = { heading?: string, items: MenuItem[] }
export type HeaderMenu = { id: string, label: string, groups: MenuGroup[] }

const BUILT_FOR_ICONS: Record<string, string> = {
  '/built-for/developers': 'i-heroicons-code-bracket-20-solid',
  '/built-for/agencies': 'i-heroicons-briefcase-20-solid',
  '/built-for/content-managers': 'i-heroicons-pencil-square-20-solid'
}

/** The header's menus, on wide screens and in the phone menu. */
export const headerMenus: HeaderMenu[] = [
  {
    id: 'built-for',
    label: 'Built for',
    groups: [{
      heading: 'By role',
      items: builtForLinks.map(link => ({ ...link, note: link.note!, icon: BUILT_FOR_ICONS[link.to]! }))
    }]
  },
  {
    id: 'product',
    label: 'Product',
    groups: [{
      items: [
        { label: 'Features', to: '/features', icon: 'i-heroicons-squares-2x2-20-solid', note: 'Editing, drafts, scheduling, SEO, logins and more' },
        { label: 'Compare', to: '/compare', icon: 'i-heroicons-scale-20-solid', note: 'CWA side by side with WordPress, Storyblok and others' },
        { label: 'Extensions & Themes', to: '/extensions-and-themes', icon: 'i-heroicons-puzzle-piece-20-solid', note: 'Add a feature or a new look to any CWA site' },
        { label: 'Try it live', to: 'demo', target: '_blank', icon: 'i-heroicons-cursor-arrow-rays-20-solid', note: 'Edit a CWA site yourself. No sign-up.' }
      ]
    }]
  },
  {
    id: 'docs',
    label: 'Docs',
    groups: [
      {
        heading: 'Documentation',
        items: [
          { label: 'Getting started', to: '/getting-started', icon: 'i-heroicons-rocket-launch-20-solid', note: 'Install CWA and sign in to your first site' },
          { label: 'Guides', to: '/guides', icon: 'i-heroicons-map-20-solid', note: 'Build a small site, from a layout to a dynamic page' },
          { label: 'Core concepts', to: '/core-concepts', icon: 'i-heroicons-light-bulb-20-solid', note: 'How a CWA site works, from the request to the admin' },
          { label: 'API', to: '/api', icon: 'i-heroicons-server-stack-20-solid', note: 'The Symfony bundle and the resources it registers' },
          { label: 'Nuxt module', to: '/nuxt-module', icon: 'i-heroicons-puzzle-piece-20-solid', note: 'What @cwa/nuxt does, part by part' },
          { label: 'Deployment', to: '/deployment', icon: 'i-heroicons-cloud-arrow-up-20-solid', note: 'One server with Docker Compose, or Kubernetes' }
        ]
      },
      {
        heading: 'Keep up',
        items: [
          { label: 'Quiz', to: '/quiz', icon: 'i-heroicons-academic-cap-20-solid', note: 'Up to ten short questions about CWA' },
          { label: 'Releases', to: '/getting-started/releases', icon: 'i-heroicons-tag-20-solid', note: 'The latest bundle, module and template releases' }
        ]
      }
    ]
  }
]

/** The docs bar's own menu of the site's pages: the docs' sections are already in the bar. */
export const siteMenu: HeaderMenu = {
  id: 'site',
  label: 'cwa.rocks',
  groups: [
    { heading: 'Built for', items: headerMenus[0]!.groups[0]!.items },
    { heading: 'Product', items: headerMenus[1]!.groups[0]!.items }
  ]
}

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
  return clean === '/' || clean === '/features' || clean === '/compare' || clean === '/extensions-and-themes' || clean.startsWith('/extensions-and-themes/') || clean.startsWith('/built-for/')
}

/** Docs pages have the docs menu: not the marketing pages, privacy or the quiz. */
export function isDocsPath(path: string) {
  const clean = path.replace(/\/+$/, '') || '/'
  return !isNightPath(clean) && clean !== '/privacy' && !/^\/quiz(\/|$)/.test(clean)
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

/** The footer's link directory: one column per heading. Only pages and files that exist. */
export type FooterColumn = { heading: string, links: SiteLink[] }
const GITHUB = 'https://github.com/components-web-app'
export const footerColumns: FooterColumn[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Features', to: '/features' },
      { label: 'Extensions & Themes', to: '/extensions-and-themes' },
      { label: 'Try it live', to: 'demo' },
      { label: 'Releases', to: '/getting-started/releases' }
    ]
  },
  { heading: 'Built for', links: builtForLinks.map(({ label, to }) => ({ label, to })) },
  {
    heading: 'Compare',
    links: [
      { label: 'Compare', to: '/compare' },
      ...COMPARISON_PRODUCTS.filter(product => product.id !== 'cwa')
        .map(product => ({ label: `CWA beside ${product.name}`, to: `/compare#with-${product.id}` }))
    ]
  },
  {
    heading: 'Docs',
    links: [
      { label: 'Getting started', to: '/getting-started' },
      { label: 'Installation', to: '/getting-started/installation' },
      { label: 'Guides', to: '/guides' },
      { label: 'Core concepts', to: '/core-concepts' },
      { label: 'API', to: '/api' },
      { label: 'Nuxt module', to: '/nuxt-module' },
      { label: 'Extending the CWA', to: '/extending-the-cwa' },
      { label: 'Deployment', to: '/deployment' },
      { label: 'Quiz', to: '/quiz' },
      { label: 'llms.txt', to: '/llms.txt' },
      { label: 'llms-full.txt', to: '/llms-full.txt' }
    ]
  },
  {
    heading: 'Project',
    links: [
      { label: 'CWA on GitHub', to: GITHUB },
      { label: 'The template on GitHub', to: `${GITHUB}/components-web-app` },
      { label: 'The API bundle on GitHub', to: `${GITHUB}/api-components-bundle` },
      { label: 'The Nuxt module on GitHub', to: `${GITHUB}/cwa-nuxt-module` },
      { label: 'Themes on GitHub', to: `${GITHUB}/themes` },
      { label: 'Extensions on GitHub', to: `${GITHUB}/extensions` },
      { label: 'Security policy', to: `${GITHUB}/components-web-app/blob/main/SECURITY.md` },
      { label: 'Contributing', to: `${GITHUB}/components-web-app/blob/main/CONTRIBUTING.md` },
      { label: 'Code of conduct', to: `${GITHUB}/components-web-app/blob/main/CODE_OF_CONDUCT.md` },
      { label: 'MIT licence', to: `${GITHUB}/components-web-app/blob/main/LICENSE` }
    ]
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy', to: '/privacy' },
      { label: 'Silverback Web Apps', to: 'https://silverbackwebapps.com' }
    ]
  }
]
