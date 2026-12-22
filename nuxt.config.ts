import tailwindcss from '@tailwindcss/vite'
import { resolveBaseUrl } from './shared/utils/baseUrl'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/eslint', '@nuxtjs/i18n', 'nuxt-security'],
  css: [
    '@fontsource/commissioner/300.css',
    '@fontsource/commissioner/400.css',
    '@fontsource/commissioner/600.css',
    '@fontsource/commissioner/700.css',
    '~/assets/main.css',
  ],
  vite: { plugins: [tailwindcss()] },
  typescript: { strict: true },
  nitro: {
    rollupConfig: {
      // Nitro turns import.meta.url into "file:///_entry.js", which crashes on Windows.
      // The generated Prisma client only uses it to set __dirname.
      plugins: [{
        name: 'prisma-dirname',
        transform(code: string, id: string) {
          if (!id.replace(/\\/g, '/').endsWith('prisma/generated/client.ts')) return
          const original = 'path.dirname(fileURLToPath(import.meta.url))'
          if (!code.includes(original)) throw new Error('The Prisma client changed: update the prisma-dirname transform.')
          return { code: code.replace(original, 'process.cwd()'), map: null }
        },
      }],
    },
  },
  i18n: {
    strategy: 'prefix',
    defaultLocale: 'el',
    rootRedirect: 'el',
    detectBrowserLanguage: false,
    baseUrl: resolveBaseUrl(process.env),
    locales: [
      { code: 'el', language: 'el-GR', name: 'Ελληνικά', file: 'el.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
      { code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.json' },
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
    ],
  },
  security: {
    csrf: true,
    rateLimiter: false,
    // The API is only for this site's own pages.
    corsHandler: false,
    headers: {
      crossOriginEmbedderPolicy: 'unsafe-none',
      contentSecurityPolicy: {
        'default-src': ["'self'"],
        'img-src': ["'self'", 'data:'],
        'font-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'script-src': ["'self'", "'nonce-{{nonce}}'", "'strict-dynamic'"],
        'connect-src': ["'self'"],
        'upgrade-insecure-requests': process.env.VERCEL === '1',
      },
    },
  },
  routeRules: {
    // The server's own rendering calls arrive with no address (also behind a proxy) and must not share a bucket.
    '/api/**': { security: { rateLimiter: { tokensPerInterval: 150, interval: 300000, whiteList: [''] } } },
  },
})
