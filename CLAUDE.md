# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## The project

A read-only Nuxt 4 site about the heritage of Siatista, on PostgreSQL. It replaces an old PHP site, which is offline and backed up outside this folder (`C:\Claude Code\Siatista-old\`).

## Commands

- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`
- `npm test` (Vitest; one file: `npx vitest run tests/unit/build.test.ts`)
- `npm run e2e` (Playwright; builds and starts the app on port 3100 with `.env`, needs the imported local database; one test: `npm run e2e -- -g "viewer"`)
- `npm run import` replaces all database content from `data/siatista.sql` and `data/fotos/` and copies linked photos to `public/fotos/`. Non-local databases need `--allow-remote`.

## Architecture

- Pages fetch one-language DTOs from `server/api/[locale]/…` (`server/utils/toDto.ts`). Routes are `/{el|en|de|fr}/{categorySlug}/{monumentSlug}`; slugs differ per language, so pages call `useSetI18nParams` for the language switch.
- Content has one column per language (`nameEl`, `slugDe`, …). Image rows store `fileName` and size; photos are never shown larger than that size (max 532 px).
- `nuxt.config.ts` holds two non-obvious settings: a Rollup transform for the Prisma client (Nitro's fake `import.meta.url` crashes on Windows), and `whiteList: ['']` on the API rate limit, because server rendering calls the API with no address and would otherwise be throttled.
- `BASE_URL` (https, the site address) is required for Vercel builds. See `README.md` for setup.
- Live on Vercel (project `siatista`, deployed through Git): the main address is <https://siatista.vercel.app>, which is the Production `BASE_URL`. Production is public; previews need a Vercel sign-in. Production and Preview have separate Prisma Postgres databases.
- **Accepted risk:** the rate limit is in memory, so each server instance counts separately.
- Design and decisions: `docs/superpowers/specs/`, `docs/superpowers/plans/`.

## Import data

`data/` is gitignored and exists only on this PC: `siatista.sql` (phpMyAdmin dump of the old database: 6 categories, 50 monuments, 492 images) and `fotos/` (original photos). The import links a photo to its row by the name `siatista_<id>.jpg` and cleans `&nbsp;` and line endings from the text. Photos with no row are kept and reported as unlinked.

## Notes for changes

- Keep UI text in all four languages: a new interface string goes in all of `i18n/locales/{el,en,de,fr}.json`, and content has one column per language.
