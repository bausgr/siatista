# Siatista Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Siatista heritage site as a read-only, four-language Nuxt site on PostgreSQL that looks like the approved mockups.

**Architecture:** A Nuxt 4 app at the repository root renders pages on the server. Nitro routes read PostgreSQL through Prisma and return one-language DTOs. A one-time TypeScript script imports `siatista.sql` directly (no MySQL needed) and links each image row to its file.

**Tech Stack:** Node 24.x, Nuxt 4.7.1, TypeScript 5.9.3 (strict), Prisma 7.10.1 with `@prisma/adapter-pg`, PostgreSQL 18 locally, Tailwind 4.3.5 (`@tailwindcss/vite`), `@nuxtjs/i18n` 10.8.0, `nuxt-security` 2.7.0, Zod 4.6.7, Vitest 5.1.2, Playwright 1.66.1.

**Spec:** `docs/superpowers/specs/2026-12-22-siatista-redesign-design.md`, `docs/REDESIGN_PLAN.md`; visuals: `design/mockups/*.html`.

## Global Constraints

- Locales and URL prefixes: `el`, `en`, `de`, `fr` (legacy `gr` becomes `el`). Every UI string exists in all four.
- Routes: `/{lang}`, `/{lang}/{categorySlug}`, `/{lang}/{categorySlug}/{monumentSlug}`. `/` redirects to `/el`.
- Counts after import: 6 categories, 50 monuments, 492 images, 111 unlinked files.
- Never render a photo larger than its stored pixel size.
- Colours: olive `#bdb671`, sage `#c6ca9e`, dark `#5f5b39`, ink `#2b2a17`, mist `#f4f5ea`. White text only on dark.
- Name "Siatista" / "Σιάτιστα", no "Municipality". WCAG 2.2 AA. Commissioner font, self-hosted.
- `package.json` `engines.node` and `.nvmrc`: `24.x` exactly. Exact dependency versions; commit `package-lock.json`.
- No Pinia (no shared client state), no Redis, no auth, no admin.
- Rate limit: `nuxt-security` default in-memory `lruCache` (per instance; accepted risk, record it in `CLAUDE.md`). CSRF stays enabled.
- Never read or write `.env`; the owner creates it. `prisma migrate`/`db`, installs, commits and pushes need approval.

## Not in git

`siatista.sql`, `html/`, `Templates and Stuff/`, `siatista-modern/`, `legacy-mockup/`, `.env*` (except `.env.example`), build outputs. This replaces the older "move `html/` to `legacy/`" step: the old code stays on the owner's PC and is not published.

## Prerequisites (owner)

- Install Node 24 (the PC has 22.24.0).
- Create the database and a `.env` with `DATABASE_URL`:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres siatista
```

## Review Focus

- A monument with no photos (none today, but the data is edited by hand): its card shows a sage placeholder, no broken image (Task 4).
- A caption that is NULL or blank in one language: the monument name is used as alt text, no empty caption box (Task 2).
- An unknown slug, or a monument under the wrong category: 404, not 500 or another monument (Task 4).
- Two monuments with the same name: distinct slugs (Task 2).
- Browsing quickly (many pages and photos): no 429 (Task 6).

---

### Task 1: Scaffold, tooling, git

**Files:** Create `package.json`, `.nvmrc`, `nuxt.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `app/app.vue`, `app/assets/main.css`, `.env.example` (`DATABASE_URL=`, `DIRECT_URL=`), `.gitignore`, `.gitattributes`.

**Produces:** scripts `dev`, `build`, `lint` (`eslint .`), `typecheck` (`nuxi typecheck`), `test` (`vitest run`), `e2e` (`playwright test`), `import` (`tsx scripts/import/run.ts`), `postinstall` (`prisma generate && nuxt prepare`).

- [ ] **Step 1:** Write the files. `main.css` holds the `@theme` tokens from the mockups. ESLint and TypeScript ignore the folders listed under "Not in git".
- [ ] **Step 2:** `npm install` the stack above plus `tsx`, `dotenv`, `vue-tsc`, `@nuxt/eslint`, `eslint`, `@fontsource/commissioner`, `@axe-core/playwright`; then `npx playwright install chromium`, `npm audit` and report.
- [ ] **Step 3:** `npm run lint`, `npm run typecheck`, `npm run build` all exit 0 (`postinstall` gets `prisma generate` once Task 3 adds the schema).
- [ ] **Step 4:** Use the `project-git-setup` skill: secret scan, initial commit, then branch `feature/redesign`. Ask before creating the public GitHub repository.

### Task 2: Dump parser and cleaning

**Files:** Create `shared/utils/slugify.ts`, `scripts/import/parseDump.ts`, `scripts/import/clean.ts`; test `tests/unit/{slugify,parseDump,clean}.test.ts`.

**Produces:**
- `parseDump(sql: string, table: 'categories'|'monuments'|'images'): Record<string, string|number|null>[]`
- `cleanText(v: string|null): string` (decodes `&nbsp;`, collapses whitespace and `\r\n`, trims; `' - '` becomes `'-'`)
- `slugify(text: string, locale: Locale): string`, `uniqueSlugs(items: {id: number; name: string}[], locale: Locale): Map<number, string>`
- `type Locale = 'el'|'en'|'de'|'fr'` in `shared/types.ts`
- `altText(caption: string|null, monumentName: string): string`

- [ ] **Step 1:** Write the failing tests.

```ts
expect(cleanText('Snapshots      &nbsp;&nbsp;')).toBe('Snapshots')
expect(cleanText('Demeure Patrona - Tati\r\n')).toBe('Demeure Patrona-Tati')
expect(slugify('αρχοντικά', 'el')).toBe('archontika')
expect(slugify('Herrenhäuser', 'de')).toBe('herrenhaeuser')
expect(slugify('Maisons de maître', 'fr')).toBe('maisons-de-maitre')
expect([...uniqueSlugs([{id:1,name:'Mill'},{id:2,name:'Mill'}], 'en').values()]).toEqual(['mill','mill-2'])
expect(altText('  ', 'Town Hall')).toBe('Town Hall')
// parseDump: a fixture with 'O\'Brien', 'd''Aghios', 'a, b)', NULL and two INSERT blocks
expect(rows.map(r => r.name_en)).toEqual(["O'Brien", "d'Aghios", 'a, b)', null])
```

- [ ] **Step 2:** `npx vitest run tests/unit` fails (modules missing).
- [ ] **Step 3:** Implement. `parseDump` is a character tokenizer for MySQL string literals, not a regex split.
- [ ] **Step 4:** Tests pass. Commit `feat: parse and clean the legacy dump`.

### Task 3: Schema and import

**Files:** Create `prisma.config.ts` (`url: process.env.DIRECT_URL || process.env.DATABASE_URL`), `prisma/schema.prisma`, `server/utils/db.ts`, `scripts/import/{build.ts,run.ts,jpegSize.ts}`; `public/fotos/`; test `tests/unit/build.test.ts`.

**Produces:**
- Models (ids keep legacy values, autoincrement): `Category{id, nameEl..nameFr, slugEl..slugFr @unique, monuments}`; `Monument{id, categoryId, nameEl.., slugEl.. @unique, images}` with `@@index([categoryId])`; `Image{id, monumentId, fileName @unique, width, height, captionEl.. String?, altEl..}` with `@@index([monumentId])`. Client output `prisma/generated`.
- `buildData(sql: string, files: {name: string; width: number; height: number}[]): {categories, monuments, images, unlinked: string[]}` validates rows with Zod and throws on a missing file or parent.
- `db: PrismaClient` using `PrismaPg` with `DATABASE_URL`.

- [ ] **Step 1:** Failing test on the real dump and `html/images/fotos`: lengths 6/50/492, `unlinked.length === 111`, image 27 has `fileName 'siatista_27.jpg'`; a fixture with a missing file throws naming it. Skip the real-data case when `siatista.sql` is absent.
- [ ] **Step 2:** Implement `buildData` and `jpegSize`; tests pass.
- [ ] **Step 3:** (approval) `npx prisma migrate dev --name init`.
- [ ] **Step 4:** Implement `run.ts`: refuse a non-localhost database unless `--allow-remote`; in one transaction delete all rows and insert; reset the three id sequences; copy only linked files to `public/fotos/`; print counts and unlinked names.
- [ ] **Step 5:** (approval: replaces table contents) `npm run import` prints `6 / 50 / 492, unlinked 111`; a second run prints the same.
- [ ] **Step 6:** Commit `feat: add schema and import script` including `public/fotos/` (about 40 MB).

### Task 4: API

**Files:** Create `server/utils/{params.ts,toDto.ts}`, `server/api/[locale]/categories.get.ts`, `server/api/[locale]/[categorySlug]/index.get.ts`, `server/api/[locale]/[categorySlug]/[monumentSlug].get.ts`; test `tests/unit/toDto.test.ts`, `tests/e2e/api.spec.ts`.

**Produces** (`shared/types.ts`):

```ts
type Slugs = Record<Locale, string>
interface Photo { src: string; width: number; height: number; alt: string; caption: string | null }
interface CategoryLink { id: number; name: string; slug: string; slugs: Slugs }
interface MonumentCard { id: number; name: string; slug: string; cover: Photo | null }
interface CategoryPage extends CategoryLink { monuments: MonumentCard[] }
interface MonumentPage { name: string; slugs: Slugs; category: CategoryLink; photos: Photo[] }
```

`GET /api/{locale}/categories → CategoryLink[]`, `/api/{locale}/{categorySlug} → CategoryPage`, `/api/{locale}/{categorySlug}/{monumentSlug} → MonumentPage`. Order by id.

- [ ] **Step 1:** Failing tests: `toPhoto` picks the locale's caption and alt; `toMonumentCard` with no images returns `cover: null`; e2e `GET /api/en/mansions` has 17 monuments; `/api/en/mansions/patronas-tatis-residence` has 3 photos; `/api/xx/categories`, `/api/en/nope` and `/api/en/churches/patronas-tatis-residence` return 404.
- [ ] **Step 2:** Implement with Zod-parsed params (`locale` enum; slug `^[a-z0-9-]{1,120}$`) and explicit Prisma `select`.
- [ ] **Step 3:** `npm test` and `npm run e2e` pass. Commit `feat: add read-only content API`.

### Task 5: Pages and components

**Files:** Create `app/pages/index.vue`, `app/pages/[categorySlug]/index.vue`, `app/pages/[categorySlug]/[monumentSlug].vue`, `app/components/{AppHeader,LanguageSwitch,CategoryNav,CategoryIcon,PhotoGrid,PhotoViewer}.vue`, `app/layouts/default.vue`, `app/error.vue`, `i18n/locales/{el,en,de,fr}.json`; test `tests/e2e/pages.spec.ts`.

**Produces:** `CategoryIcon` props `{categoryId: number}`; `PhotoGrid` props `{photos: Photo[]}`, emits `open: [index: number]`; `PhotoViewer` props `{photos: Photo[]}`, `defineModel<number | null>('index')`.

- [ ] **Step 1:** Failing e2e: each locale's home has `html[lang]` equal to it, its title, 6 category links; `/` lands on `/el`; on a monument page, switching EN→DE keeps the same monument under German slugs; viewer: open, ArrowRight wraps 3→1, Escape closes and focus returns to the opener; unknown URL shows the localized 404.
- [ ] **Step 2:** Implement from the mockups. i18n `strategy: 'prefix'`, `useSetI18nParams` with `slugs`, `useLocaleHead` for `lang`/`hreflang`. Home intro text is copied from the spec; home strips use files `311, 27, 228, 356` at most `22rem` tall.
- [ ] **Step 3:** e2e, lint, typecheck pass. Commit `feat: add public pages`.

### Task 6: Hardening, accessibility, docs

**Files:** Modify `nuxt.config.ts`, `CLAUDE.md`, `docs/REDESIGN_PLAN.md`; create `tests/e2e/{a11y,security}.spec.ts`.

- [ ] **Step 1:** Failing tests: axe reports no serious or critical violations on home, a category, a monument and the open viewer, desktop and 375 px; no horizontal scroll at 320 px; responses carry a CSP and no `x-powered-by`; 40 consecutive page loads with their photos never return 429; more than 150 direct API calls in 5 minutes from one IP do.
- [ ] **Step 2:** Configure `nuxt-security`: CSP limited to `'self'` (plus nonce), `csrf: true`, default rate limit on `/api/**`, limiter off for `/fotos/**` and `/_nuxt/**`, and server-side rendering's internal calls must not share one bucket.
- [ ] **Step 3:** All tests and `npm run build` pass. Update the two documents (new commands, accepted risk). Commit.
- [ ] **Step 4:** Verify per the global rules (checks, then `security-reviewer` and `qa-agent`); report findings and wait.

## Release (separate, after review)

Vercel preview and production setup follows the `vercel-deploy` skill: two Prisma Postgres databases, the owner migrates and runs `npm run import -- --allow-remote`, then PR to `main`.
