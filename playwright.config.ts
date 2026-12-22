import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:3100' },
  webServer: {
    command: 'npm run build && node --env-file=.env .output/server/index.mjs',
    url: 'http://127.0.0.1:3100/en',
    env: { PORT: '3100', HOST: '127.0.0.1' },
    timeout: 180_000,
    reuseExistingServer: false,
  },
})
