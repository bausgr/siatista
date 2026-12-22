# Siatista

Read-only heritage site of Siatista in Greek, English, German and French (Nuxt 4, PostgreSQL, Prisma 7).

Live site: <https://siatista.vercel.app>

## Setup

1. Install Node 22 and PostgreSQL, and create an empty database.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. `npm install`
4. `npx prisma migrate dev` creates the tables.
5. `npm run import` loads the content. It needs `data/siatista.sql` and `data/fotos/`, which are not in the repository.
6. `npm run dev`

## Checks

`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e` (needs the imported database; run `npx playwright install chromium` once).

## Vercel

Deploy through Git: a branch push makes a Preview, a merge to `main` releases to Production.

1. Import the repository and set Node.js to 22.x.
2. Create two Prisma Postgres databases, one connected to Production only and one to Preview only, with no variable prefix. They add `DATABASE_URL` (direct, used for migrations) and `DATABASE_URL_POOLED` (used by the site).
3. Set `BASE_URL` (the site address, starting with `https://`, no trailing slash) for each environment, then redeploy. Production uses `https://siatista.vercel.app`; search engine links are built from it.
4. A production build creates the tables itself. Preview builds never do. In a new PowerShell window, set `DATABASE_URL` **and** `DIRECT_URL` to the preview database (otherwise `.env` can point the command at your local one), run `npx prisma migrate status` and check that the host is not `localhost`, then run `npx prisma migrate deploy` and close the window.
5. Load the content from this PC with `npm run import -- --allow-remote`, with `DATABASE_URL` and `DIRECT_URL` set to the target database in that shell only. It replaces all content.
