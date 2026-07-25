# Competition (`/lomba`) notes

Prestigious competition notes live in `docs/prestigious-competition.md`.

Scope:
- Public app: `app/app/lomba/*` served as `app.domain/lomba/*` by `proxy.ts`.
- Admin review: `app/admin/lomba/*` served as `admin.domain/lomba/*` by `proxy.ts`.
- API submit/list: `app/api/competitions/route.ts`.

Main structure:
- `components/competition/card.tsx`: public card, card image, like button, organizer row.
- `components/competition/review-dialog.tsx`: shared detail/review dialog used by app and admin.
- `components/competition/submit/*`: submit form steps for `/lomba/tambah`.
- `lib/competition/utils.ts`: date, price, social URL, pagination helpers.
- `lib/competition/upload.ts`: upload limits.
- `lib/competition/image-webp.ts`: reusable client-side image-to-WebP helpers.
- `lib/competition/options.ts`: category, participant, activity options.

No compatibility wrappers: import from `components/competition/*` and `lib/competition/*` directly.

Data flow:
1. User submits from `app.domain/lomba/tambah`.
2. Client optimizes images to WebP via `lib/competition/image-webp.ts`.
3. API uploads logo/posters to R2 and inserts `competition` row.
4. Admin reviews at `admin.domain/lomba`.
5. Approve sets `reviewStatus = "approved"`; public list only shows approved rows.

Important behavior:
- Admin cannot create or edit regular competitions. Regular competitions come from user app submit only.
- Admin delete removes DB row and attempts R2 file deletion with `Promise.allSettled`.
- Public `/lomba` is server-first: server fetches approved competitions, client handles search/filter/pagination.
- Shared dialog keeps app/admin detail UI aligned.

Best practices for future changes:
- Prefer shared helpers in `lib/competition/utils.ts` before adding local formatter functions.
- Put submit step UI in `components/competition/submit/` instead of growing `page.tsx`.
- Keep `components/ui/*` untouched unless updating shadcn/base-ui components intentionally.
- For Next.js internal navigation, use `next/link`.
- For trigger components rendering non-buttons, set `nativeButton={false}`.
- Revalidate both public and admin paths when review status changes.

Common checks:
- `npm run lint`
- `npm run typecheck`
