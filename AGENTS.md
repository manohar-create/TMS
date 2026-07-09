# AGENTS.md

## Cursor Cloud specific instructions

### Repository layout note
- The `main` branch currently contains only a placeholder `README.md` (no application). The actual **TMS** application lives on feature branches. This branch is a self-contained **Next.js 16 (App Router) + Prisma + SQLite** full-stack app (frontend, REST route handlers, and DB in one Node process). If you start a session on an empty `main`, check out the relevant feature branch before setting up.

### Stack & scripts
- Next.js 16 / React 19 / TypeScript / Tailwind v4, Prisma 6 ORM. Package manager is **npm** (a `package-lock.json` is committed). Node 20+ (Node 22 works).
- Standard commands live in `package.json` (`dev`, `build`, `start`, `lint`, `prisma:push`, `db:seed`, `db:reset`). See `README.md` for full docs.

### First-run setup (not handled by the update script)
The update script only runs `npm install` (which also runs `prisma generate` via `postinstall`). Because `.env` and the SQLite DB are git-ignored, each fresh VM must also do:
1. `cp .env.example .env` — the app requires `DATABASE_URL` (defaults to `file:./dev.db`) and a `JWT_SECRET`. The default `.env.example` `JWT_SECRET` placeholder works for local dev; set a real random value if desired.
2. `npm run prisma:push` — creates the SQLite schema at `prisma/dev.db`.
3. `npm run db:seed` — loads demo data (idempotent-ish; use `npm run db:reset` to wipe + reseed).

### Running & testing
- `npm run dev` starts the app on http://localhost:3000 (Turbopack). The login page is at `/login`.
- Demo accounts (all password `password123`): `admin@tms.com` (Super Admin), `manager@tms.com`, `lead@tms.com`, `employee@tms.com`. The login screen has clickable demo-account cards that auto-fill credentials.
- Auth uses JWT in an httpOnly cookie; unauthenticated requests to app routes are redirected to `/login` by middleware.
- `npm run lint` currently reports 0 errors (only `react-hooks` warnings) and exits 0.
- There is no automated test suite on this branch; verify changes via `npm run build`, `npm run lint`, and manual/API testing (e.g. `POST /api/auth/login` then hit `/api/auth/me`).

### Gotchas
- The schema is intentionally SQLite/PostgreSQL-portable (enum-like values stored as strings, validated in `src/lib/enums.ts`). To use Postgres, switch the `datasource` provider in `prisma/schema.prisma` and update `DATABASE_URL`.
- Next.js warns that the `middleware` file convention is deprecated in favor of `proxy`; this is only a warning and does not affect functionality.
