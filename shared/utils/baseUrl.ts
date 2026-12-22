/** Canonical and hreflang links use this address, so a Vercel build must not guess it. */
export function resolveBaseUrl(env: Record<string, string | undefined>): string {
  const url = env.BASE_URL?.replace(/\/+$/, '')
  if (env.VERCEL === '1' && !url?.startsWith('https://')) {
    throw new Error('Set BASE_URL to the site address, starting with https://')
  }
  return url || 'http://localhost:3000'
}
