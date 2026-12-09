nuxt.hook('cwa:extend', (register) => {
  register({
    name: '@acme/cwa-shop',
    prefix: 'Shop',
    label: 'Shop',
    dir: resolve('./cwa'),
  })
})
