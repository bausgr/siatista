# Siatista

Read-only heritage site of Siatista in Greek, English, German and French (Nuxt 4, PostgreSQL, Prisma 7).

## Setup

1. Install Node 24 and PostgreSQL, and create an empty database.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. `npm install`
4. `npx prisma migrate dev` creates the tables.
5. `npm run import` loads the content. It needs `siatista.sql` and `html/images/fotos/`, which are not in the repository.
6. `npm run dev`

## Checks

`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e` (needs the imported database; run `npx playwright install chromium` once).

## Vercel

Set `DATABASE_URL`, `DIRECT_URL` and `BASE_URL` (the site address, starting with `https://`). Preview and Production use separate databases.
