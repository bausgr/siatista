import { describe, expect, it } from 'vitest'
import { resolveBaseUrl } from '#shared/utils/baseUrl'

describe('resolveBaseUrl', () => {
  it('drops trailing slashes', () => {
    expect(resolveBaseUrl({ BASE_URL: 'https://example.org//' })).toBe('https://example.org')
  })
  it('falls back to localhost off Vercel', () => {
    expect(resolveBaseUrl({})).toBe('http://localhost:3000')
  })
  it('refuses a Vercel build without an https address', () => {
    expect(() => resolveBaseUrl({ VERCEL: '1' })).toThrow('BASE_URL')
    expect(() => resolveBaseUrl({ VERCEL: '1', BASE_URL: 'http://example.org' })).toThrow('BASE_URL')
  })
})
