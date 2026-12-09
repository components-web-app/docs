import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: {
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
    }),
    // content/standalone/<name>.md is served at /<name> by app/pages/<name>.vue.
    standalone: defineCollection({
      type: 'page',
      source: {
        include: 'standalone/*.md',
        prefix: '/'
      }
    }),
    pages: defineCollection({
      type: 'page',
      source: {
        include: '**/*.yml',
        // Section titles for the docs sidebar
        exclude: ['**/_dir.yml']
      },
      schema: z.object({
        hero: z.record(z.string(), z.any()).optional(),
        sections: z.array(z.any()).optional(),
        faq: z.record(z.string(), z.any()).optional(),
        closing: z.record(z.string(), z.any()).optional(),
        areas: z.array(z.any()).optional(),
        missing: z.record(z.string(), z.any()).optional(),
        example: z.record(z.string(), z.any()).optional(),
        views: z.array(z.any()).optional(),
        map: z.record(z.string(), z.any()).optional(),
        ideas: z.record(z.string(), z.any()).optional(),
        limits: z.record(z.string(), z.any()).optional(),
        lists: z.record(z.string(), z.any()).optional(),
        running: z.record(z.string(), z.any()).optional(),
        questions: z.record(z.string(), z.any()).optional(),
        steps: z.record(z.string(), z.any()).optional(),
        flood: z.record(z.string(), z.any()).optional(),
        live: z.record(z.string(), z.any()).optional(),
        audience: z.record(z.string(), z.any()).optional(),
        contributors: z.record(z.string(), z.any()).optional()
      })
    })
  }
})
