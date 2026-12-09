// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  // Shown on the page as they are, not run
  { ignores: ['code-samples/**'] }
)
