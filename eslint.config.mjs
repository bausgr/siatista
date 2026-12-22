import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  ignores: ['html/**', 'siatista-modern/**', 'legacy-mockup/**', 'design/**', 'docs/**', 'Templates and Stuff/**', 'prisma/generated/**'],
})
