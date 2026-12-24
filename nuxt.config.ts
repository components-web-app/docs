import { fileURLToPath } from 'node:url'
import { codeDark, codeLight } from './shared/code-themes'
import { SITE_ORIGIN, docsCollection, liveChannels, vercelHostRedirects, versionRedirects } from './shared/docs-versions'
import { vipRoute } from './shared/vip'

type RouteRulesMap = Record<string, { prerender?: boolean, redirect?: { to: string, statusCode: 301 | 302 | 307 | 308 } }>

const routeRules: RouteRulesMap = {
  '/api/search.json': { prerender: true },
  // The first docs site's Basic Usage section, still in search results
  '/basic-usage': { redirect: { to: '/guides', statusCode: 301 } },
  '/basic-usage/create-your-first-component': { redirect: { to: '/guides/your-first-component', statusCode: 301 } },
  '/basic-usage/pages-and-layouts': { redirect: { to: '/core-concepts/layouts-and-pages', statusCode: 301 } },
  // Built for Business became the agencies page
  '/built-for-business': { redirect: { to: '/built-for/agencies', statusCode: 301 } },
  // Why CWA became the comparison page
  '/why-cwa': { redirect: { to: '/compare', statusCode: 301 } },
  // cwa-api was one page until it was split into per-service sub-pages
  '/nuxt-module/cwa-api': { redirect: { to: '/nuxt-module/cwa-api/overview', statusCode: 301 } },
  // The template replaced Behat with PHPUnit functional tests
  '/deployment/faster-behat-tests': { redirect: { to: '/deployment/faster-functional-tests', statusCode: 301 } },
  // The API section was restructured: users-and-security split into users/*, data-fixtures into data-fixtures/*,
  // and the overview became the section's index page
  '/api/users-and-security': { redirect: { to: '/api/users/authentication', statusCode: 301 } },
  '/api/data-fixtures': { redirect: { to: '/api/data-fixtures/getting-started', statusCode: 301 } },
  '/api/overview': { redirect: { to: '/api', statusCode: 301 } },
  // The form composables moved out of component/ into their own form/ folder
  '/nuxt-module/component-helpers/rich-text-editor': { redirect: { to: '/nuxt-module/component-helpers/html-content#a-rich-text-editor', statusCode: 301 } },
  '/edge/nuxt-module/component-helpers/rich-text-editor': { redirect: { to: '/edge/nuxt-module/component-helpers/html-content#a-rich-text-editor', statusCode: 301 } },
  '/nuxt-module/composables/component/use-cwa-form': { redirect: { to: '/nuxt-module/composables/form/use-cwa-form', statusCode: 301 } },
  '/nuxt-module/composables/component/use-cwa-form-input': { redirect: { to: '/nuxt-module/composables/form/use-cwa-form-input', statusCode: 301 } },
  '/nuxt-module/composables/component/use-cwa-form-repeated': { redirect: { to: '/nuxt-module/composables/form/use-cwa-form-repeated', statusCode: 301 } },
  '/nuxt-module/composables/component/use-cwa-form-collection': { redirect: { to: '/nuxt-module/composables/form/use-cwa-form-collection', statusCode: 301 } },
  // The hand-written upgrade pages were replaced by the Releases page, which shows each release's notes from GitHub
  '/api/upgrading': { redirect: { to: '/getting-started/releases', statusCode: 301 } },
  '/nuxt-module/upgrading': { redirect: { to: '/getting-started/releases', statusCode: 301 } },
  '/deployment/upgrading-the-template': { redirect: { to: '/getting-started/releases', statusCode: 301 } },
  // The base theme was split into the themes repository's components (#466)
  '/extensions-and-themes/base': { redirect: { to: '/extensions-and-themes', statusCode: 301 } }
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/image',
    '@nuxt/ui',
    '@comark/nuxt',
    'nuxt-og-image',
    'nuxt-svgo',
    '@nuxt/scripts'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // Used by nuxt-og-image (absolute og:image URLs). Canonical URLs, the sitemap and
  // structured data use the same origin, plus the version's path (shared/docs-versions.ts).
  site: {
    url: SITE_ORIGIN,
    name: 'CWA (Components Web App)'
  },

  colorMode: {
    disableTransition: true,
    preference: 'dark'
  },

  content: {
    build: {
      markdown: {
        highlight: {
          langs: ['json', 'js', 'ts', 'html', 'css', 'vue', 'shell', 'mdc', 'md', 'yaml', 'php'],
          theme: { default: codeDark, dark: codeDark, light: codeLight }
        }
      }
    }
  },
  ui: {
    prose: true
  },

  runtimeConfig: {
    public: {
      // The docs chat assistant (docs #1). Decided at build time, so a deploy without an
      // Anthropic key ships no chat button. The key itself is only read by /api/chat.
      // Cloudflare Turnstile's site key for the chat's bot check; the secret is only read by /api/chat
      turnstileSiteKey: '',
      chat: {
        enabled: Boolean(process.env.NUXT_ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY)
          || ['1', 'true'].includes(process.env.NUXT_CHAT_MOCK ?? '')
      },
      // The contact form (shared/contact/handler.ts). Like the chat, decided at build time: it needs
      // the SES key and Turnstile (the site key here, the secret in /api/contact), so it never takes
      // messages without the bot check. Mock mode (local testing) needs neither.
      contact: {
        enabled: Boolean(process.env.NUXT_CONTACT_AWS_ACCESS_KEY_ID && process.env.NUXT_CONTACT_AWS_SECRET_ACCESS_KEY && process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY)
          || ['1', 'true'].includes(process.env.NUXT_CONTACT_MOCK ?? '')
      },
      scripts: {
        cloudflareWebAnalytics: {
          // .env
          // NUXT_PUBLIC_SCRIPTS_CLOUDFLARE_WEB_ANALYTICS_TOKEN=<your-token>
          token: ''
        }
      }
    }
  },

  routeRules,

  future: {
    compatibilityVersion: 4
  },

  compatibilityDate: '2024-07-11',

  nitro: {
    // Addresses that aren't pages (shared/docs-versions.ts › vercelHostRedirects, versionRedirects). Routes listed here
    // come before Vercel's filesystem check.
    vercel: {
      config: {
        routes: [...vercelHostRedirects(), vipRoute, ...versionRedirects()]
      }
    },
    // The quiz bank (quiz/config.yml and quiz/bank/**) for the /api/quiz/* routes (server/utils/quiz-bank.ts)
    serverAssets: [
      { baseName: 'quiz', dir: fileURLToPath(new URL('./quiz', import.meta.url)), pattern: '**/*.yml' },
      // The code shown on the marketing pages (server/api/code-samples.json.get.ts)
      { baseName: 'code-samples', dir: fileURLToPath(new URL('./code-samples', import.meta.url)) }
    ],
    prerender: {
      routes: [
        '/',
        '/llms.txt',
        '/llms-full.txt',
        // llms-full.txt by section (server/utils/agent-markdown.ts › LLMS_PARTS)
        '/llms-basics.txt',
        '/llms-api.txt',
        '/llms-nuxt.txt',
        '/llms-deployment.txt',
        '/sitemap.xml',
        '/robots.txt',
        '/api/stats.json',
        '/api/releases.json',
        // The version switcher asks it whether the other version has the same page
        '/api/docs-version.json',
        // Every other docs version: its first page (the rest are crawled from there) and its search
        ...liveChannels().filter(channel => docsCollection(channel) !== 'docs').flatMap(channel => [
          `/${channel.id}/getting-started`,
          `/api/search/${channel.id}.json`
        ]),
        // The chat assistant's retrieval corpus, fetched by the /api/chat edge function
        '/api/chat-index.json',
        // The marketing pages' code (useCodeSamples)
        '/api/code-samples.json',
        // The quiz: two page shells, and its data, which no page links to
        '/quiz',
        '/quiz/play',
        '/api/quiz/config.json',
        // Every quiz set: QUIZ_SETS in quiz/core.ts
        ...['beginner', 'intermediate', 'advanced', 'expert', 'whats-new', 'operations', 'security', 'from-symfony'].flatMap(level => [
          `/api/quiz/questions/${level}.json`,
          `/api/quiz/keys/${level}.json`
        ])
      ],
      crawlLinks: true
    }
  },

  vite: {
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
        '@vue/devtools-kit',
        'highcharts/esm/highcharts.js',
        'highcharts/esm/modules/sankey.js',
        'highcharts/esm/modules/organization.js'
      ]
    },
    ssr: {
      noExternal: ['highcharts']
    }
  },

  typescript: {
    strict: false
  },

  hooks: {
    // Define components as global to use them in `.md` (feel free to add those you need)
    'components:extend': (components) => {
      components
        .filter(c => ['UButton', 'UIcon'].includes(c.pascalName))
        .forEach((c) => { c.global = true })
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  fonts: {
    families: [
      // The page's own face: the headline weight is preloaded, so the hero wraps the same on first paint
      {
        name: 'DM Sans',
        weights: [400, 500, 600, 700],
        styles: ['normal', 'italic'],
        preload: { weights: [700], styles: ['normal'], subsets: ['latin'] }
      },
      {
        name: 'Caveat',
        weights: [400],
        styles: ['normal']
      },
      {
        name: 'JetBrains Mono',
        styles: ['normal'],
        weights: [400, 600]
      },
      {
        name: 'Source Code Pro',
        styles: ['normal'],
        weights: [600]
      }
    ]
  },

  icon: {
    // Icons rendered only in the browser (the version switcher's menu, the header's menus once
    // a page has changed) must be in the client bundle: the prerendered site has no icon API
    clientBundle: {
      icons: ['heroicons:check-20-solid', 'heroicons:folder-20-solid', 'heroicons:document-20-solid', 'heroicons:academic-cap-20-solid', 'heroicons:briefcase-20-solid', 'heroicons:cloud-arrow-up-20-solid', 'heroicons:code-bracket-20-solid', 'heroicons:cursor-arrow-rays-20-solid', 'heroicons:light-bulb-20-solid', 'heroicons:map-20-solid', 'heroicons:pencil-square-20-solid', 'heroicons:puzzle-piece-20-solid', 'heroicons:rocket-launch-20-solid', 'heroicons:scale-20-solid', 'heroicons:server-stack-20-solid', 'heroicons:squares-2x2-20-solid', 'heroicons:tag-20-solid']
    },
    customCollections: [
      {
        prefix: 'custom',
        dir: './app/assets/custom-icons'
      }
    ]
  },

  // Contributors' GitHub pictures are fetched and resized when the site is built, then served from
  // here, so a visitor's browser never asks GitHub for them.
  image: {
    domains: ['avatars.githubusercontent.com']
  },

  // The site is prerendered (nuxt generate), so OG images are generated at build time
  // only. There is no runtime image endpoint to abuse, so no signing secret is needed.
  ogImage: {
    zeroRuntime: true
  },

  scripts: {
    registry: {
      cloudflareWebAnalytics: { trigger: 'onNuxtReady' }
    }
  }
})
