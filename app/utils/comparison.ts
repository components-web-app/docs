// How CWA compares with other ways to build an editable website, product by product.
// One source for the tables on /compare and Built for Agencies.
// Every cell came from the product's own docs, feature or pricing pages, read on COMPARISON_AS_OF,
// or on the product's own `asOf` if it was read at another time. The AI assistant, version history
// and phone rows were read for every product in December 2026.
// Re-check prices and plan limits before changing a cell: they move often.

export const COMPARISON_AS_OF = 'October to December 2026'

export type ComparisonValue = 'yes' | 'partly' | 'no' | 'paid' | 'planned' | 'unknown' | 'text'

export interface ComparisonCell {
  value: ComparisonValue
  note: string
}

export interface ComparisonProduct {
  id: string
  name: string
  asOf?: string
  sources: { label: string, url: string }[]
}

export interface ComparisonRow {
  id: string
  label: string
  /** For the small table beside the closest products */
  short?: string
  cells: Record<string, ComparisonCell>
}

export const COMPARISON_PRODUCTS: ComparisonProduct[] = [
  { id: 'cwa', name: 'CWA', sources: [] },
  {
    id: 'wordpress',
    name: 'WordPress',
    sources: [
      { label: 'Revisions', url: 'https://wordpress.org/documentation/article/revisions/' },
      { label: 'MCP Adapter', url: 'https://developer.wordpress.org/news/2026/02/from-abilities-to-ai-agents-introducing-the-wordpress-mcp-adapter/' },
      { label: 'Mobile apps', url: 'https://wordpress.org/mobile/' },
      { label: 'The app on self-hosted sites', url: 'https://make.wordpress.org/mobile/2022/07/27/refocusing-the-wordpress-app-on-core-features/' },
      { label: 'Synced patterns', url: 'https://wordpress.org/documentation/article/reusable-blocks/' },
      { label: 'Post status', url: 'https://wordpress.org/documentation/article/post-status/' },
      { label: 'Curating the editor', url: 'https://developer.wordpress.org/block-editor/how-to-guides/curating-the-editor-experience/' },
      { label: 'theme.json settings', url: 'https://developer.wordpress.org/block-editor/how-to-guides/themes/global-settings-and-styles/' },
      { label: 'Elementor Role Manager', url: 'https://elementor.com/help/role-manager/' },
      { label: 'Caching', url: 'https://developer.wordpress.org/advanced-administration/performance/cache/' },
      { label: 'Licence', url: 'https://wordpress.org/about/license/' },
      { label: 'Elementor pricing', url: 'https://elementor.com/pricing/' }
    ]
  },
  {
    id: 'storyblok',
    name: 'Storyblok',
    sources: [
      { label: 'History', url: 'https://www.storyblok.com/docs/manuals/history' },
      { label: 'MCP server', url: 'https://www.storyblok.com/docs/tooling/mcp-server' },
      { label: 'MCP server setup', url: 'https://www.storyblok.com/docs/tooling/mcp-server/setup' },
      { label: 'Visual Editor manual', url: 'https://www.storyblok.com/docs/manuals/visual-editor' },
      { label: 'Visual Editor', url: 'https://www.storyblok.com/docs/concepts/visual-editor' },
      { label: 'Fields', url: 'https://www.storyblok.com/docs/concepts/fields' },
      { label: 'Cache invalidation', url: 'https://www.storyblok.com/docs/api/content-delivery/v2/getting-started/cache-invalidation' },
      { label: 'Pricing', url: 'https://www.storyblok.com/pricing' }
    ]
  },
  {
    id: 'contentful',
    name: 'Contentful',
    sources: [
      { label: 'Versions', url: 'https://www.contentful.com/help/content-and-entries/versions/' },
      { label: 'MCP server', url: 'https://www.contentful.com/developers/docs/tools/mcp-server/' },
      { label: 'Content Operations Agent', url: 'https://www.contentful.com/help/ai-automations/content-operations-agent/' },
      { label: 'Supported browsers', url: 'https://www.contentful.com/help/getting-started/contentful-web-app-overview/' },
      { label: 'Live preview', url: 'https://www.contentful.com/developers/docs/tutorials/preview/live-preview/' },
      { label: 'Studio built-in styles', url: 'https://www.contentful.com/developers/docs/experiences/built-in-styles/' },
      { label: 'Webhooks', url: 'https://www.contentful.com/help/faq/webhooks/' },
      { label: 'Pricing', url: 'https://www.contentful.com/pricing/' }
    ]
  },
  {
    id: 'sanity',
    name: 'Sanity',
    sources: [
      { label: 'History', url: 'https://www.sanity.io/docs/user-guides/history-experience' },
      { label: 'MCP server', url: 'https://www.sanity.io/docs/ai/mcp-server' },
      { label: 'Content Agent', url: 'https://www.sanity.io/docs/content-agent/introduction' },
      { label: 'Studio on narrow screens', url: 'https://www.sanity.io/docs/changelog/studio-NS4zMC4w' },
      { label: 'Visual editing overlays', url: 'https://www.sanity.io/docs/visual-editing/visual-editing-overlays' },
      { label: 'Array type', url: 'https://www.sanity.io/docs/studio/array-type' },
      { label: 'Caching in Next.js', url: 'https://www.sanity.io/docs/nextjs/caching-and-revalidation-in-nextjs' },
      { label: 'Repository and licence', url: 'https://github.com/sanity-io/sanity' },
      { label: 'Pricing', url: 'https://www.sanity.io/pricing' }
    ]
  },
  {
    id: 'payload',
    name: 'Payload',
    sources: [
      { label: 'Versions', url: 'https://payloadcms.com/docs/versions/overview' },
      { label: 'MCP plugin', url: 'https://payloadcms.com/docs/plugins/mcp' },
      { label: 'MCP plugin source', url: 'https://github.com/payloadcms/payload/tree/main/packages/plugin-mcp/src' },
      { label: 'Admin panel', url: 'https://payloadcms.com/docs/admin/overview' },
      { label: 'Blocks field', url: 'https://payloadcms.com/docs/fields/blocks' },
      { label: 'Live preview', url: 'https://payloadcms.com/docs/live-preview/overview' },
      { label: 'Drafts and scheduling', url: 'https://payloadcms.com/docs/versions/drafts' },
      { label: 'Locked documents', url: 'https://payloadcms.com/docs/admin/locked-documents' },
      { label: 'Plugins', url: 'https://payloadcms.com/docs/plugins/overview' },
      { label: 'Enterprise features', url: 'https://payloadcms.com/enterprise' },
      { label: 'Visual Editor (Enterprise)', url: 'https://payloadcms.com/enterprise/visual-editor' },
      { label: 'Repository and licence', url: 'https://github.com/payloadcms/payload' }
    ]
  },
  {
    id: 'apostrophe',
    name: 'ApostropheCMS',
    asOf: 'December 2026',
    sources: [
      { label: 'Document Versions extension', url: 'https://apostrophecms.com/extensions/document-version' },
      { label: 'AI Helper', url: 'https://apostrophecms.com/extensions/ai-helper' },
      { label: 'Editing on a phone', url: 'https://apostrophecms.com/mobile-demo' },
      { label: 'Astro integration', url: 'https://github.com/apostrophecms/apostrophe/tree/main/packages/apostrophe-astro' },
      { label: 'Areas and widgets', url: 'https://apostrophecms.com/docs/guide/areas-and-widgets.html' },
      { label: 'Widget styles', url: 'https://apostrophecms.com/docs/guide/widget-styles.html' },
      { label: 'Global styles', url: 'https://apostrophecms.com/docs/guide/global-styles.html' },
      { label: 'Layout widget', url: 'https://apostrophecms.com/docs/guide/core-widgets.html' },
      { label: 'Design tools', url: 'https://apostrophecms.com/product/design-tools' },
      { label: 'Caching', url: 'https://apostrophecms.com/docs/guide/caching.html' },
      { label: 'Scheduled publishing', url: 'https://apostrophecms.com/extensions/scheduled-publishing' },
      { label: 'Relationships', url: 'https://apostrophecms.com/docs/guide/relationships.html' },
      { label: 'Advisory lock timeout', url: 'https://apostrophecms.com/docs/reference/modules/doc.html' },
      { label: 'Document locking (source code)', url: 'https://github.com/apostrophecms/apostrophe/blob/main/packages/apostrophe/modules/%40apostrophecms/ui/ui/apos/composables/useAdvisoryLock.js' },
      { label: 'Document versions', url: 'https://apostrophecms.com/docs/guide/document-versions.html' },
      { label: 'Databases', url: 'https://apostrophecms.com/docs/guide/choosing-a-database.html' },
      { label: 'Media', url: 'https://apostrophecms.com/docs/guide/media.html' },
      { label: 'Sign-up extension', url: 'https://apostrophecms.com/extensions/signup' },
      { label: 'Hosting', url: 'https://apostrophecms.com/hosting' },
      { label: 'Repository and licence', url: 'https://github.com/apostrophecms/apostrophe' },
      { label: 'Pricing', url: 'https://apostrophecms.com/pricing' }
    ]
  },
  {
    id: 'emdash',
    name: 'EmDash',
    asOf: 'December 2026',
    sources: [
      { label: 'MCP server', url: 'https://docs.emdashcms.com/reference/mcp-server/' },
      { label: 'AI tools', url: 'https://docs.emdashcms.com/guides/ai-tools/' },
      { label: 'Admin changelog', url: 'https://github.com/emdash-cms/emdash/blob/main/packages/admin/CHANGELOG.md' },
      { label: 'Working with content', url: 'https://docs.emdashcms.com/guides/working-with-content/' },
      { label: 'Blocks', url: 'https://docs.emdashcms.com/guides/blocks/' },
      { label: 'Sections', url: 'https://docs.emdashcms.com/guides/sections/' },
      { label: 'Route caching', url: 'https://docs.emdashcms.com/deployment/route-caching/' },
      { label: 'Content lifecycle', url: 'https://docs.emdashcms.com/reference/content-lifecycle/' },
      { label: 'Configuration', url: 'https://docs.emdashcms.com/reference/configuration/' },
      { label: 'Authentication', url: 'https://docs.emdashcms.com/guides/authentication/' },
      { label: 'SEO', url: 'https://docs.emdashcms.com/guides/seo/' },
      { label: 'Cloudflare deployment', url: 'https://docs.emdashcms.com/deployment/cloudflare/' },
      { label: 'Node.js deployment', url: 'https://docs.emdashcms.com/deployment/nodejs/' },
      { label: 'Repository and licence', url: 'https://github.com/emdash-cms/emdash' }
    ]
  },
  {
    id: 'drupal',
    name: 'Drupal',
    sources: [
      { label: 'Revisions', url: 'https://www.drupal.org/docs/administering-a-drupal-site/node-revisions' },
      { label: 'Diff', url: 'https://www.drupal.org/project/diff' },
      { label: 'MCP Server', url: 'https://www.drupal.org/project/mcp_server' },
      { label: 'AI Agents', url: 'https://www.drupal.org/project/ai_agents' },
      { label: 'Site Agent', url: 'https://www.drupal.org/project/site_agent' },
      { label: 'Internal page cache', url: 'https://www.drupal.org/docs/administering-a-drupal-site/internal-page-cache' },
      { label: 'Cache tags', url: 'https://www.drupal.org/docs/drupal-apis/cache-api/cache-tags' },
      { label: 'Purge', url: 'https://www.drupal.org/project/purge' },
      { label: 'Scheduler', url: 'https://www.drupal.org/project/scheduler' },
      { label: 'Canvas', url: 'https://www.drupal.org/project/canvas' },
      { label: 'Canvas Content Editor', url: 'https://www.drupal.org/project/canvas_content_editor' },
      { label: 'Licence', url: 'https://www.drupal.org/about/licensing' }
    ]
  },
  {
    id: 'webflow',
    name: 'Webflow',
    sources: [
      { label: 'Backups', url: 'https://help.webflow.com/hc/en-us/articles/33961244069395-Save-and-restore-backups' },
      { label: 'MCP server', url: 'https://developers.webflow.com/mcp/reference/how-it-works' },
      { label: 'AI tools', url: 'https://developers.webflow.com/data/docs/ai-tools' },
      { label: 'System requirements', url: 'https://help.webflow.com/hc/en-us/articles/33961260162323-Intro-to-Webflow' },
      { label: 'Pricing and features', url: 'https://webflow.com/pricing' },
      { label: 'Scheduled publishing', url: 'https://help.webflow.com/hc/en-us/articles/33961272476563' },
      { label: 'Site plans from May 2026', url: 'https://help.webflow.com/hc/en-us/articles/51059955082387' },
      { label: 'Code components', url: 'https://developers.webflow.com/code-components/introduction' },
      { label: 'Marketer role', url: 'https://university.webflow.com/resources/guides/quick-guide-marketer-role' }
    ]
  },
  {
    id: 'wix',
    name: 'Wix Studio',
    sources: [
      { label: 'Site history', url: 'https://support.wix.com/en/article/viewing-and-managing-your-site-history?tabs=Studio-Editor' },
      { label: 'Wix MCP', url: 'https://dev.wix.com/docs/api-reference/articles/ai-tools/wix-mcp/about-the-wix-mcp' },
      { label: 'Editing in the Wix app', url: 'https://support.wix.com/en/article/wix-app-request-editing-your-site-using-the-wix-app' },
      { label: 'Plans', url: 'https://www.wix.com/studio/plans' },
      { label: 'Caching pages', url: 'https://support.wix.com/en/article/site-performance-caching-pages-to-optimize-loading-speed' },
      { label: 'Editing permissions', url: 'https://support.wix.com/en/article/studio-editor-editing-permissions-per-page' },
      { label: 'Collaborating on a site', url: 'https://support.wix.com/en/article/studio-editor-collaborating-on-a-site' },
      { label: 'How clients edit their site', url: 'https://support.wix.com/en/article/studio-editor-understanding-how-clients-edit-their-site' }
    ]
  }
]

const c = (value: ComparisonValue, note: string): ComparisonCell => ({ value, note })

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'live-page',
    short: 'Editors work on the live page',
    label: 'Editors work on the live page of your own front end',
    cells: {
      cwa: c('yes', 'On the live site, in edit mode'),
      wordpress: c('partly', 'In the block editor, styled like your theme; not for a separate front end'),
      storyblok: c('partly', 'Your site in a preview frame inside Storyblok; click a block to edit it'),
      contentful: c('partly', 'Preview frame with links to each field; Studio drag and drop is React-only, on Premium'),
      sanity: c('partly', 'Preview frame in Studio; overlays on your site open Studio to edit'),
      payload: c('partly', 'Preview frame in the admin; a visual editor is listed as coming soon among its Enterprise features'),
      apostrophe: c('yes', 'On the live site, in edit mode, with its own templates or an Astro front end'),
      emdash: c('partly', 'Text is edited on the live Astro page; blocks are added and ordered in the admin'),
      drupal: c('partly', 'On pages Drupal renders; a separate front end needs add-ons'),
      webflow: c('partly', 'On the live page, but only for sites built in Webflow'),
      wix: c('partly', 'On the live page, but only for sites built in Wix')
    }
  },
  {
    id: 'guardrails',
    short: 'The design stays as you built it',
    label: 'Editors can\'t change the design: only the blocks and styles a developer made',
    cells: {
      cwa: c('yes', 'Only the components allowed in each component group, and the styles a developer made; no colour, font or spacing controls'),
      wordpress: c('partly', 'Editors get colour, font size and spacing pickers, Global Styles and Elementor\'s design panels; theme.json, allowed blocks and locking can close most of it'),
      storyblok: c('yes', 'Blocks and fields a developer defines, allowed or denied per field'),
      contentful: c('yes', 'Fields a developer defines; in Studio (Premium), only the style controls a developer lists, plus margin unless turned off'),
      sanity: c('yes', 'Fields and types a developer defines, allowed per field'),
      payload: c('yes', 'Blocks and fields a developer defines, allowed per field'),
      apostrophe: c('partly', 'Sold on editors\' design tools: site-wide styles, colour pickers and spacing per widget, a column layout they resize; each is off until a developer adds it'),
      emdash: c('yes', 'Blocks a developer defines; their components set all the styling'),
      drupal: c('partly', 'Canvas editors fill the props a component defines, but limiting which components they use is a contributed module, in alpha'),
      webflow: c('yes', 'Content editor and Marketer roles can\'t change styles, classes or structure; designers can'),
      wix: c('partly', 'Content mode keeps the design safe, but clients can open the full editor; their role decides what they can do there')
    }
  },
  {
    id: 'realtime',
    short: 'Editors see each other working',
    label: 'Editors see each other working, in real time',
    cells: {
      cwa: c('yes', 'See who\'s on each page and in each field; rich text merges as you type, with live cursors'),
      wordpress: c('no', 'Taken out of WordPress 7.0, not on the 7.2 roadmap'),
      storyblok: c('unknown', 'Claimed in its marketing; not found in its docs'),
      contentful: c('paid', 'Live collaboration on paid plans'),
      sanity: c('yes', 'Real-time editing and presence on every plan'),
      payload: c('no', 'One editor per document at a time; multi-player editing is listed as coming soon among its Enterprise features'),
      apostrophe: c('no', 'One editor per document at a time; the lock lapses 15 seconds after their browser goes quiet, and another editor can take control'),
      emdash: c('yes', 'Off by default; when on, rich text merges as you type, with live cursors'),
      drupal: c('no', 'Not in core'),
      webflow: c('yes', 'Real-time collaboration'),
      wix: c('yes', 'Several people can edit at once')
    }
  },
  {
    id: 'ai',
    short: 'Manage content with your own AI assistant',
    label: 'Manage content with your own AI assistant',
    cells: {
      cwa: c('yes', 'Drafts unless an admin allows live changes; the admin\'s own permissions; never deletes'),
      wordpress: c('partly', 'An official add-on runs as the signed-in user, but edits no content until a developer adds it'),
      storyblok: c('partly', 'An official MCP server signs in as you; it can delete after a confirm'),
      contentful: c('partly', 'Its MCP server and agent act as the signed-in user; the MCP server can publish and delete'),
      sanity: c('yes', 'Its Content Agent leaves drafts, uses your permissions and can\'t delete; its MCP server can publish'),
      payload: c('partly', 'An official MCP plugin acts as a user\'s API key; it can publish, and delete if allowed'),
      apostrophe: c('no', 'Its free AI Helper (MIT) generates text and images for an editor to insert; nothing edits the site by itself'),
      emdash: c('partly', 'A built-in MCP server limited by your role; it can publish and delete'),
      drupal: c('partly', 'Contributed modules only; one keeps changes as drafts, the others vary'),
      webflow: c('partly', 'An official MCP server works within your role; it can publish and delete'),
      wix: c('partly', 'An official MCP signs in as you or with an API key, and can publish')
    }
  },
  {
    id: 'version-history',
    short: 'Version history, with restore',
    label: 'Earlier versions kept, and can be restored',
    cells: {
      cwa: c('yes', 'Every change to the content, with a preview and restore; kept 30 days by default'),
      wordpress: c('yes', 'Revisions in core: compare and restore; all kept unless the host limits them'),
      storyblok: c('partly', 'Restore any version; kept 1 day on the free plan, 30 or 180 days on paid plans, with no limit on Elite'),
      contentful: c('yes', 'Compare and restore entries or single fields, on the main environment'),
      sanity: c('partly', 'Kept 3 days on the free plan, 90 or 365 days on paid plans'),
      payload: c('yes', 'Once a developer turns it on: compare and restore; 100 per document by default'),
      apostrophe: c('yes', 'Compare earlier versions and restore one to the draft'),
      emdash: c('yes', 'View earlier versions and restore one as a new draft'),
      drupal: c('yes', 'Revisions in core, with Revert; side by side needs the Diff module'),
      webflow: c('paid', 'Site backups to preview and restore; a free site restores only the last two, unless it\'s in a paid Workspace plan'),
      wix: c('yes', 'Restore any of the last 1,000 saved versions; CMS items have their own history')
    }
  },
  {
    id: 'cache',
    short: 'Publishing clears only the pages that changed',
    label: 'Publishing clears only the pages that changed, out to the CDN',
    cells: {
      cwa: c('yes', 'Built in, by cache tag; Cloudflare\'s edge needs an API token'),
      wordpress: c('no', 'Left to caching plugins or your host'),
      storyblok: c('no', 'Its API cache updates; your site\'s cache is webhooks you write'),
      contentful: c('partly', 'Its own API CDN purges on publish; your site\'s cache is webhooks you write'),
      sanity: c('partly', 'Automatic on the Next.js App Router; elsewhere webhooks you write'),
      payload: c('no', 'Its website template calls Next.js revalidation; the rest is yours'),
      apostrophe: c('partly', 'Optional ETags show which pages changed; it doesn\'t purge your CDN'),
      emdash: c('yes', 'By cache tag on Cloudflare; on Node.js, only that server process\'s own cache'),
      drupal: c('yes', 'In core, by cache tag; a CDN needs contributed modules'),
      webflow: c('yes', 'Managed, on Webflow\'s own hosting'),
      wix: c('partly', 'Managed; caches are cleared site-wide on publish')
    }
  },
  {
    id: 'phone',
    label: 'Editors can make changes from a phone',
    short: 'Edit from a phone',
    cells: {
      cwa: c('yes', 'In edit mode on the page, laid out for a phone: a bottom bar, sheets and long press'),
      wordpress: c('yes', 'Official iOS and Android apps; some features on self-hosted sites need Jetpack'),
      storyblok: c('unknown', 'Not in its docs; a mobile preview, but no editing app found'),
      contentful: c('no', 'Contentful says its web app doesn\'t support mobile browsers'),
      sanity: c('partly', 'The Studio works in a phone browser, with its panels as tabs; no app'),
      payload: c('unknown', 'No app, and nothing in its docs about phones'),
      apostrophe: c('no', 'Editing is designed for a laptop or desktop, it says'),
      emdash: c('yes', 'The admin works on phones; no app'),
      drupal: c('unknown', 'No app, and no official word on editing from a phone'),
      webflow: c('no', 'Needs a desktop or laptop with a mouse and keyboard'),
      wix: c('unknown', 'Studio sites can\'t be edited in the Wix app; its browser editor on a phone not checked')
    }
  },
  {
    id: 'scheduling',
    label: 'Drafts and scheduled publishing on the free version',
    cells: {
      cwa: c('yes', 'Drafts per component; scheduling for components and pages'),
      wordpress: c('yes', 'Drafts and scheduled posts in core'),
      storyblok: c('paid', 'Drafts free; scheduling on paid plans'),
      contentful: c('paid', 'Scheduling on paid plans'),
      sanity: c('paid', 'Drafts free; scheduled drafts on paid plans'),
      payload: c('yes', 'Drafts and scheduling; scheduling needs a jobs runner'),
      apostrophe: c('yes', 'Drafts per page or item; scheduling with a free module and a cron job'),
      emdash: c('yes', 'Built in, per page or entry'),
      drupal: c('yes', 'Drafts in core; scheduling with the free Scheduler module'),
      webflow: c('paid', 'Scheduling for new CMS items, not on the Starter or Basic site plans'),
      wix: c('yes', 'Scheduling for CMS items and blog posts (plan not checked)')
    }
  },
  {
    id: 'reuse',
    label: 'One piece of content on many pages, edited once',
    cells: {
      cwa: c('yes', 'Shared components'),
      wordpress: c('yes', 'Synced patterns'),
      storyblok: c('yes', 'References'),
      contentful: c('yes', 'References'),
      sanity: c('yes', 'References'),
      payload: c('yes', 'Relationship fields'),
      apostrophe: c('yes', 'Relationship fields'),
      emdash: c('partly', 'Widget areas, and sections placed by a template; a section an editor inserts is a copy'),
      drupal: c('unknown', 'Not checked for this table'),
      webflow: c('unknown', 'Not checked for this table'),
      wix: c('yes', 'Global sections')
    }
  },
  {
    id: 'included',
    label: 'Sign-in, forms, image variants, SEO and deployment included',
    cells: {
      cwa: c('yes', 'All of them, with structured data for search engines and a deploy pipeline for Docker or Kubernetes'),
      wordpress: c('partly', 'Users and image sizes in core; forms, SEO and caching are plugins'),
      storyblok: c('partly', 'An image service; no visitor sign-in, forms or hosting'),
      contentful: c('partly', 'An image API; no visitor sign-in or forms'),
      sanity: c('partly', 'An image pipeline; no visitor sign-in or forms'),
      payload: c('partly', 'Sign-in, image sizes, and form and SEO plugins; deployment is yours'),
      apostrophe: c('partly', 'Sign-in, image sizes, and free form and SEO modules; visitor sign-up is Pro, deployment is yours or its managed hosting'),
      emdash: c('partly', 'Sign-in, a forms plugin, images and SEO; Docker and Cloudflare setup, but no Kubernetes or CI in its docs'),
      drupal: c('partly', 'Users and image styles in core; forms and SEO are contributed modules'),
      webflow: c('partly', 'Hosting, forms and SEO; member sign-in ended in January 2026'),
      wix: c('yes', 'Hosting, SEO tools, members and forms (members and forms not re-checked)')
    }
  },
  {
    id: 'open-source',
    label: 'Open source and self-hosted',
    cells: {
      cwa: c('yes', 'MIT, on your own servers'),
      wordpress: c('yes', 'GPLv2 or later'),
      storyblok: c('no', 'Hosted service'),
      contentful: c('no', 'Hosted service'),
      sanity: c('partly', 'The Studio is MIT; your content is hosted by Sanity'),
      payload: c('yes', 'MIT'),
      apostrophe: c('yes', 'MIT core, on your own servers; Pro extensions are paid'),
      emdash: c('yes', 'MIT, on Cloudflare or your own Node.js server'),
      drupal: c('yes', 'GPLv2 or later'),
      webflow: c('no', 'Hosted service'),
      wix: c('no', 'Hosted service')
    }
  },
  {
    id: 'pricing',
    label: 'How you pay',
    cells: {
      cwa: c('text', 'Free software; you pay for your own hosting'),
      wordpress: c('text', 'Free; Elementor Pro is per site, per year'),
      storyblok: c('text', 'Per plan, plus seats and API requests'),
      contentful: c('text', 'Per plan'),
      sanity: c('text', 'Per seat, plus API requests'),
      payload: c('text', 'Free to self-host'),
      apostrophe: c('text', 'Free to self-host; Pro is monthly, plus a fee per editor after five'),
      emdash: c('text', 'Free; you pay for your hosting'),
      drupal: c('text', 'Free'),
      webflow: c('text', 'Per site, plus per-seat workspace plans'),
      wix: c('text', 'Per site')
    }
  }
]

/** Built for Agencies' table: CWA vs the two closest products */
export const COMPARISON_CLOSEST = {
  products: ['cwa', 'apostrophe', 'emdash'],
  rows: ['live-page', 'guardrails', 'realtime', 'phone', 'ai', 'version-history', 'cache'].map(id => COMPARISON_ROWS.find(row => row.id === id)!)
}

/** How each mark reads */
export const COMPARISON_MARKS: Record<ComparisonValue, string> = {
  yes: 'Yes',
  partly: 'Partly',
  no: 'No',
  paid: 'Paid plan',
  planned: 'Planned',
  unknown: 'Not checked',
  text: ''
}
