import { defineContentConfig, defineCollection, z } from '@nuxt/content'
import { docsSources } from './shared/docs-sources'
import { docsCollection } from './shared/docs-versions'

// One collection per docs version: `docs` is the current one, `docs_edge` and so on the others.
const docsCollections = Object.fromEntries(docsSources().map(({ channel, cwd }) => [docsCollection(channel), defineCollection({
  type: 'page',
  source: {
    cwd,
    // Each section's .navigation.yml gives its sidebar title.
    include: '**/{*.md,.navigation.yml}',
    // Pages outside the docs (privacy, why CWA) are their own collection, so they stay out of the sidebar and search.
    exclude: ['standalone/**']
  },
  schema: z.object({
    badge: z.object({
      label: z.string(),
      color: z.string().optional(),
      variant: z.string().optional()
    }).optional(),
    links: z.array(z.record(z.string(), z.any())).optional()
  })
})]))

export default defineContentConfig({
  collections: {
    ...docsCollections,
    // content/standalone/<path>.md is served by app/pages/<path>.vue.
    standalone: defineCollection({
      type: 'page',
      source: {
        include: 'standalone/**/*.md',
        prefix: '/'
      }
    }),
    pages: defineCollection({
      type: 'page',
      source: {
        include: '**/*.yml',
        // Section titles for the docs sidebar, and the list of themes and extensions (its own collection)
        exclude: ['**/.navigation.yml', '**/_dir.yml', 'extensions.yml']
      },
      schema: z.object({
        hero: z.record(z.string(), z.any()).optional(),
        sections: z.array(z.any()).optional(),
        faq: z.record(z.string(), z.any()).optional(),
        closing: z.record(z.string(), z.any()).optional(),
        // content/features.yml: every feature, and the client brief on the home page
        areas: z.array(z.object({
          id: z.string(),
          title: z.string(),
          description: z.string().optional(),
          items: z.array(z.object({
            title: z.string(),
            text: z.string(),
            brief: z.string().optional(),
            dev: z.string().optional(),
            briefOrder: z.number().optional(),
            link: z.object({ label: z.string(), to: z.string() }).optional()
          }))
        })).optional(),
        missing: z.record(z.string(), z.any()).optional(),
        files: z.record(z.string(), z.any()).optional(),
        map: z.record(z.string(), z.any()).optional(),
        stack: z.record(z.string(), z.any()).optional(),
        first: z.record(z.string(), z.any()).optional(),
        limits: z.record(z.string(), z.any()).optional(),
        running: z.record(z.string(), z.any()).optional(),
        questions: z.record(z.string(), z.any()).optional(),
        extend: z.record(z.string(), z.any()).optional(),
        steps: z.record(z.string(), z.any()).optional(),
        story: z.record(z.string(), z.any()).optional(),
        zoom: z.record(z.string(), z.any()).optional(),
        flood: z.record(z.string(), z.any()).optional(),
        live: z.record(z.string(), z.any()).optional(),
        audience: z.record(z.string(), z.any()).optional(),
        plan: z.record(z.string(), z.any()).optional(),
        sites: z.record(z.string(), z.any()).optional(),
        costs: z.record(z.string(), z.any()).optional(),
        // content/built-for/content-managers.yml: the next step for a reader who wants a site built
        hire: z.record(z.string(), z.any()).optional(),
        compliance: z.record(z.string(), z.any()).optional(),
        fit: z.record(z.string(), z.any()).optional(),
        performance: z.record(z.string(), z.any()).optional(),
        groups: z.array(z.any()).optional(),
        glance: z.record(z.string(), z.any()).optional(),
        approaches: z.record(z.string(), z.any()).optional(),
        // content/support.yml
        plans: z.record(z.string(), z.any()).optional(),
        times: z.record(z.string(), z.any()).optional(),
        covered: z.record(z.string(), z.any()).optional(),
        contact: z.record(z.string(), z.any()).optional(),
        // content/extensions-and-themes.yml
        how: z.record(z.string(), z.any()).optional(),
        available: z.record(z.string(), z.any()).optional(),
        build: z.record(z.string(), z.any()).optional()
      })
    }),
    // content/extensions.yml: the themes and extensions in /extensions-and-themes, one page each. Add one here.
    extensions: defineCollection({
      type: 'data',
      source: 'extensions.yml',
      schema: z.object({
        items: z.array(z.object({
          slug: z.string().regex(/^[a-z][a-z0-9-]*$/),
          name: z.string(),
          type: z.enum(['Theme', 'Extension']),
          text: z.string(),
          summary: z.string(),
          status: z.string().optional(),
          note: z.string().optional(),
          providers: z.string().optional(),
          adds: z.array(z.string()),
          shots: z.array(z.object({
            src: z.string().optional(),
            alt: z.string().optional(),
            needed: z.string().optional()
          })),
          install: z.object({
            command: z.string(),
            steps: z.array(z.string()),
            docs: z.object({ label: z.string(), to: z.string() })
          }),
          repo: z.string().url()
        }))
      })
    })
  }
})
