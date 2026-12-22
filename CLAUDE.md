# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Two codebases

The **new site** (repository root: `app/`, `server/`, `shared/`, `scripts/`, `prisma/`) is a read-only Nuxt 4 app on PostgreSQL. The **legacy PHP site** (`html/`) is kept on this PC for reference and is gitignored, as are `siatista.sql`, the prototypes and the design sources. The global stack rules apply to the new site, not to the PHP.

## New site: commands

- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`
- `npm test` (Vitest; one file: `npx vitest run tests/unit/build.test.ts`)
- `npm run e2e` (Playwright; builds and starts the app on port 3100 with `.env`, needs the imported local database; one test: `npm run e2e -- -g "viewer"`)
- `npm run import` replaces all database content from `siatista.sql` and copies linked photos to `public/fotos/`. Non-local databases need `--allow-remote`.

## New site: architecture

- Pages fetch one-language DTOs from `server/api/[locale]/…` (`server/utils/toDto.ts`). Routes are `/{el|en|de|fr}/{categorySlug}/{monumentSlug}`; slugs differ per language, so pages call `useSetI18nParams` for the language switch.
- Content has one column per language (`nameEl`, `slugDe`, …). Image rows store `fileName` and size; photos are never shown larger than that size (max 532 px).
- `nuxt.config.ts` holds two non-obvious settings: a Rollup transform for the Prisma client (Nitro's fake `import.meta.url` crashes on Windows), and `whiteList: ['']` on the API rate limit, because server rendering calls the API with no address and would otherwise be throttled.
- `BASE_URL` (https, the site address) is required for Vercel builds. See `README.md` for setup.
- **Accepted risk:** the rate limit is in memory, so each server instance counts separately.
- Design and decisions: `docs/superpowers/specs/`, `docs/superpowers/plans/`, `design/mockups/`.

## Legacy site: what it is

A legacy multilingual (Greek, English, German, French) PHP site about the town of Siatista: heritage categories (mansions, churches, tradition, museums, monuments, city images), monuments per category, and photo galleries with captions. The live site's code is the `html/` folder. `siatista.sql` is a phpMyAdmin dump of the database (structure and data). `siatista-modern/` is a static vanilla-JS prototype (hash routing, content in `js/data.json`, its own copy of the photos); it does not use the planned stack. `legacy-mockup/` and `docs/legacy-mockup.html` are static reproductions of the legacy design. `Templates and Stuff/` holds Photoshop source files (.psd) and a Thumbs.db; they are not used by the site.

The legacy code has no Composer file, build step, linter or tests; the npm commands above belong to the new site only. To run it locally you need a PHP server (PHP 5.x-era code, see below) with a MySQL database named `siatista`.

## Running the legacy site

Serve `html/` as the document root with an old PHP that still has the `mysql_*` functions (removed in PHP 7). Entry point: `html/screen1.php?lang=gr|en|de|fr`. There is no test or lint command.

The PHP files use short open tags (`<?`), so `short_open_tag` must be on:

```powershell
php -d short_open_tag=On -S localhost:8000 -t html
```

XAMPP is installed at `C:\xampp`, but the SQL dump reports PHP 8.2.12, which cannot run this site.

The prototype is served from its own folder:

```powershell
py -m http.server 8080 -d siatista-modern
```

Python was not found on this PC (2026-12-22).

## Architecture

- **Pages are flat PHP scripts in `html/`**: `screen1.php` (language selector: links to `screen2.php?lang=...`), `screen2.php` (main category menu with six image-map areas that link to `screen3.php`), `screen3.php` (category or monument page: left column lists monuments via `get_monuments_by_cat`, right column shows the selected monument's first image and its caption; the slideshow and "more pics" control use the hidden `slideform` `<select>` lists), and `screen4.php` (a static prototype with hard-coded monument list and image, not linked from the other pages).
- **Shared bootstrap**: `screen3.php` reads `lang`, `cat_id` and `mon_id` from `$_REQUEST`, and `screen2.php` reads only `lang`; both include `includes/includes.php`, which includes `db_fns.php` and `get_funcs.php`. `screen1.php` is plain HTML. `display_funcs.php` and `script_for_images.php` are not included by any page.
- **Data access**: `db_connect()` in `db_fns.php` opens a persistent `mysql_pconnect` to localhost, user root, empty password, database `siatista`. `get_funcs.php` runs raw SQL with values interpolated directly into strings (`where cat_id='$cat_id'`), so there is no parameterization. Results are fetched with `db_result_to_array`.
- **Database tables** (see `siatista.sql`; MyISAM, no foreign keys): `categories` (`cat_id`, `name_gr/en/de/fr`), `monuments` (`mon_id`, `cat_id`, `name_gr/en/de/fr`), `images` (`img_id`, `mon_id`, `lezanta_gr/en/de/fr` captions).
- **Localization pattern**: each page repeats `if ($lang=="gr") ... else if ($lang=="en") ...` to pick the `name_<lang>` / `lezanta_<lang>` column. Add a language by touching every page, not one place.
- **Images**: the category thumbnails are `html/images/img_menus.jpg` with hard-coded `<area>` coords in each page. Monument pictures are `images/fotos/siatista_<img_id>.jpg`. Captions are in the database. Language-specific "more pictures" buttons are `images/more_pics*.{jpg,png}`.
- **Front end**: plain HTML 4.01 Transitional with `style.css` (background class per page and language, e.g. `bg_page2_gr`), inline `<script>` slideshow functions (`next`, `previous`, `first`, `last`) that swap `document.images.show.src`. Some code uses `document.all`, which only works in old IE.

## Known problems (do not copy these)

- `get_monument()` uses `$cat_id` (undefined) in its SQL; `get_lezanta()` has invalid SQL (`from images img_id=...`); `display_category_title()` in `display_funcs.php` is malformed; `display_monuments()` is defined twice. These functions are currently unused or unreachable, but fix them before reusing.
- `screen3.php` has a typo in its JavaScript (`document.sAlideform` in `last()`), `next()` throws after swapping the image and caption because `document.lezantes` does not exist, and `previous()` decrements `current` twice. Also, `$lang` comes straight from `$_REQUEST` with no default, so a missing `lang` gives undefined-index notices.
- The database credentials are hard-coded in `db_fns.php` as root with an empty password. Move them to a config file outside the web root before any deployment.
- `mysql_*` functions are removed in PHP 7+. Migrating to PDO with prepared statements is the right fix, not a cosmetic change.
- The PHP has no secret handling of its own, and `siatista.sql` holds the full database, so committing it to a public repo publishes all of it.

## Legacy data

Current database `siatista` (MySQL/MariaDB): `categories` (6 rows), `monuments` (50), `images` (492). Structure and known issues are in `docs/REDESIGN_PLAN.md`.

Images: `html/images/fotos/` has 603 `siatista_<n>.jpg` files; the `images` table has 492 rows and no file-name column. The file↔row link is only the naming convention. Each image must be associated with its database row (stored file reference per row), and the difference must be reconciled before migration. Compared with `siatista.sql` (2026-12-22): all 492 rows have a file, 111 files have no row, and no image or monument points to a missing parent. Do not treat the folder as the source of truth. The data needs cleaning on migration: category names contain `&nbsp;` and trailing spaces, and some captions end in `\r\n`. Decision: files with no matching row are kept (not deleted); the migration reports them as unlinked for manual assignment.

## Notes for changes

- Keep UI text in all four languages. In the new site, a new interface string goes in all of `i18n/locales/{el,en,de,fr}.json`, and content has one column per language.
- `screen3.php` and `screen4.php` both render the category sidebar and the category/monument layout; keep them in sync if you change shared markup.
