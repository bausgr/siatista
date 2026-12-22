# Siatista redesign and stack migration

> Note (2026-12-22): the old site, prototypes and design files named below were moved out of this project. The import now reads `data/`.

Status: **built locally 2026-12-22, not released.** Where this file differs from `docs/superpowers/plans/2026-12-22-siatista-redesign.md` (no Pinia; `html/` stays untracked instead of moving to `legacy/`; `/el` prefix), the newer plan wins.

## Context

The legacy site in `html/` is PHP 5-era code: `mysql_*` calls, raw SQL built from request values, and a root account with an empty password hard-coded in `html/includes/db_fns.php`. It presents Siatista's heritage (categories, monuments, photo galleries with captions) in Greek, English, German and French.

The goal is to redesign the look and feel and move to the modern stack from the global rules: TypeScript (strict), Vue 3 with Nuxt, Pinia, Tailwind CSS, Zod, Prisma 7 on PostgreSQL, deployed on Vercel.

## Current database (phpMyAdmin, database `siatista`, server 127.0.0.1)

| Table | Rows | Columns | Keys |
|---|---|---|---|
| `categories` | 6 | `cat_id` int(3), `name_gr/en/de/fr` varchar(255) | PK `cat_id`, no AUTO_INCREMENT |
| `monuments` | 50 | `mon_id` int(3), `cat_id` int(3), `name_gr/en/de/fr` varchar(255) | PK `mon_id`; no index on `cat_id`; no AUTO_INCREMENT |
| `images` | 492 | `img_id` int(3), `mon_id` int(3), `lezanta_gr/en/de/fr` varchar(255) | PK `img_id`; no index on `mon_id`; no AUTO_INCREMENT |

- No foreign keys were visible in the structure pages.
- Engines are MyISAM per table (the totals row shows InnoDB).
- Gallery pictures are files at `html/images/fotos/siatista_<img_id>.jpg`. The DB has no column for the file name or path; the link is only the naming convention. `display_images()` references `images/monuments/...`, a different path; that folder does not exist.
- **File vs row mismatch (checked 2026-12-21):** `html/images/fotos/` holds 603 `siatista_<n>.jpg` files plus `Thumbs.db`. The `images` table holds 492 rows. Compared with the `siatista.sql` dump (2026-12-22): all 492 rows have a file and 111 files have no row. No image or monument points to a missing parent.
- **Decision (user, 2026-12-21):** keep the files that have no matching row. They stay in `html/images/fotos/` and are not deleted. Their link to a monument is still unknown, so the migration reports them as unlinked for manual assignment. Do not drop them.
- Some rows repeat the same caption for different `img_id`s (e.g. 141–146 share one caption, 137 and 138 share another). Confirm whether these are separate photos.
- `html/images/` also holds design assets: `bg_page1/2/3` (png/jpg, `_final`, and `_de/_en/_fr` variants), `img_*.jpg` category images, `more_pics*`, and a file named `Copy of bg_page3.png`. Decide which are kept.

## Decisions (answered by user)

- **Stack:** Nuxt + Vue 3, TypeScript strict, Pinia, Tailwind, Zod, Prisma 7 on PostgreSQL (driver adapter; pooled URL at runtime, direct URL for migrations). Node version pinned exactly in `engines` and `.nvmrc`.
- **Hosting:** Vercel, deployed through Git only. Branch push creates a preview; merge to `main` releases to production.
- **Database:** migrate MySQL data to PostgreSQL with a one-time script. Verify row counts 6 / 50 / 492 and sample rows against the source.
- **Scope:** read-only public site. No admin panel; content changes go straight to the database.
- **Images:** the gallery files stay in the repo as static assets. Each image must be linked to its database row, so the DB is the source of truth for which picture belongs to which monument and caption. Trade-off: each image change needs a redeploy. Accepted because content is read-only. Flag this again before the first commit.
- **Image ↔ database link:** add a stored file reference per image row (for example `file_name`, such as `siatista_<img_id>.jpg`) and a validated `alt` text per language. The migration script must write that column from the file list, not rely on the naming convention at runtime.
- **Design:** no references yet. Propose 2-3 directions for a heritage town site; the user picks one; then static Tailwind mockups (responsive, WCAG 2.2 AA), checked with screenshots.
- **URLs:** `/{lang}/...` prefix per language with localized slugs, so each language is indexable.
- **Legacy PHP:** after cutover, move `html/` PHP into `legacy/` (not served) for reference.

## Recommended approach

1. **Design:** collect or propose design directions; build static HTML + Tailwind mockups; get approval before any backend work.
2. **Backend plan:** schema (add slugs, auto-increment ids, foreign keys, indexes on `monuments.cat_id` and `images.mon_id`), migration script MySQL → PostgreSQL, Nuxt server routes with Zod validation, parameterised Prisma queries only. Get approval before implementing.
3. **Migration:** run the script against a local PostgreSQL copy first; compare counts and samples.
4. **Build:** Nuxt pages per language and category/monument, gallery with keyboard-accessible slideshow, four-language content.
5. **Verify:** type check (`nuxi typecheck`), lint, Vitest, Playwright (each page in four languages, desktop and mobile, reduced motion), build. Then `security-reviewer` and `qa-agent` in parallel (global Verify rules), and report their findings.
6. **Release:** feature branch, Vercel preview, user checks the preview, PR to `main` after approval.

## Critical files (current, to be replaced)

- `html/screen1.php` language selector
- `html/screen2.php` category menu (image-map links to `screen3.php`)
- `html/screen3.php` category/monument page with slideshow
- `html/screen4.php` static prototype
- `html/includes/db_fns.php` credentials and `mysql_*` connection
- `html/includes/get_funcs.php` raw SQL with known bugs
- `html/style.css` per-language background classes

## Verification of this plan

- Compare the migrated PostgreSQL data with the MySQL source (row counts 6 / 50 / 492, sample rows, captions in all four languages).
- Check every route in four languages and at mobile and desktop widths.
- Confirm no credentials are committed; `.env` ignored, `.env.example` lists variable names only.
