# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
# gapaiprestasi.id

## Cloudflare Workers

Route `gapaiprestasi.id/*` memakai record A apex yang sudah ada dengan proxy Cloudflare aktif. Subdomain tidak ikut dirutekan.

Build dari checkout bersih tanpa file `.env`, `.env.local`, `.env.production`, `.env.development`, dan variannya. OpenNext memasukkan nilai file tersebut ke bundle. Simpan rahasia runtime di Worker Secrets, bukan di file build.

```bash
bun install --frozen-lockfile
NEXT_PUBLIC_BETTER_AUTH_URL=https://gapaiprestasi.id \
NEXT_PUBLIC_APP_URL=https://gapaiprestasi.id/app \
NEXT_PUBLIC_ADMIN_URL=https://gapaiprestasi.id/admin \
npm run build:worker
npm run deploy:worker -- --secrets-file /path/to/worker-secrets.json
```

Isi JSON dengan nama dari `secrets.required` di `wrangler.jsonc`. Worker memakai Hyperdrive untuk terhubung ke proyek Neon `gapaiprestasi`; Node lokal dan migrasi memakai URL direct Neon di `DATABASE_URL`. Untuk preview lokal, simpan secret di `.dev.vars`, set `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` ke URL Neon, lalu jalankan `npm run preview:worker` setelah build. Tambahkan `https://gapaiprestasi.id/api/auth/callback/google` ke daftar redirect URI Google OAuth.

```bash
scripts/check-worker.sh https://gapaiprestasi.id
```
