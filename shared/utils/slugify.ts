import type { Locale } from '../types'

const DIGRAPHS: [RegExp, string][] = [[/ου/g, 'ou'], [/αι/g, 'ai'], [/ει/g, 'ei'], [/οι/g, 'oi'], [/μπ/g, 'b'], [/ντ/g, 'nt'], [/γγ/g, 'ng'], [/γκ/g, 'gk']]
const GREEK: Record<string, string> = {
  α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm',
  ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o',
}
const GERMAN: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }

export function slugify(text: string, locale: Locale): string {
  let s = text.toLowerCase()
  if (locale === 'de') s = s.replace(/[äöüß]/g, c => GERMAN[c] ?? c)
  s = s.normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe')
  for (const [pattern, latin] of DIGRAPHS) s = s.replace(pattern, latin)
  s = s.replace(/[α-ω]/g, c => GREEK[c] ?? c)
  return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100)
}

export function uniqueSlugs(items: { id: number, name: string }[], locale: Locale): Map<number, string> {
  const used = new Set<string>()
  const result = new Map<number, string>()
  for (const { id, name } of items) {
    const base = slugify(name, locale) || String(id)
    let slug = base
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`
    used.add(slug)
    result.set(id, slug)
  }
  return result
}
