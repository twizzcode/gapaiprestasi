# Prestigious competition (`/lomba-bergengsi`) notes

Scope:
- Public app: `app/app/lomba-bergengsi/*` served as `app.domain/lomba-bergengsi/*` by `proxy.ts`.
- Admin: `app/admin/lomba-bergengsi/*` served as `admin.domain/lomba-bergengsi/*` by `proxy.ts`.
- Admin API: `app/api/admin/prestigious-competitions/*`.

Main structure:
- `components/competition/prestigious/table.tsx`: shared app/admin list table.
- `components/competition/prestigious/table-skeleton.tsx`: shared list loading UI.
- `components/competition/detail/*`: shared detail/read UI.
- `lib/competition/detail/*`: detail types, tabs, status maps.
- `lib/prestigious-competition-db.ts`: row-to-detail adapter and cached fetch helpers.
- `lib/storage.ts`: `/api/files?key=...` parser.

Important behavior:
- Admin creates a blank published draft after confirmation.
- Admin delete removes DB row and attempts R2 file deletion with `Promise.allSettled`.
- Public list still filters/sorts in memory after fetching published rows.
- Admin list uses DB-level search and pagination.
- Detail tabs are shared between public read page and admin edit shell.

Common checks:
- `npm run lint`
- `npm run typecheck`
