import { createResolver, defineNuxtModule } from '@nuxt/kit'

export default defineNuxtModule({
  meta: { name: '@acme/cwa-shop' },
  setup(_options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    nuxt.hook('cwa:build:extend', (register) => {
      register({
        name: '@acme/cwa-shop',
        prefix: 'Shop',
        label: 'Shop',
        dir: resolve('./cwa'),
      })
    })
  },
})
