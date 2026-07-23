# Admin Panel Structure

Struktur admin panel untuk mengelola konten lomba dan lomba bergengsi.

## Access

### Development
- **Admin Panel**: `http://admin.lvh.me:3000`
- Main Site: `http://lvh.me:3000`
- App Site: `http://app.lvh.me:3000`

### Production
- **Admin Panel**: `https://admin.gerbangprestasi.my.id`
- Main Site: `https://gerbangprestasi.my.id`
- App Site: `https://app.gerbangprestasi.my.id`

## Routes (di subdomain admin)

### Admin Pages
- `/` - Dashboard admin
- `/lomba` - Kelola lomba (list)
- `/lomba/tambah` - Tambah lomba baru
- `/lomba-bergengsi` - Kelola lomba bergengsi (list)
- `/lomba-bergengsi/tambah` - Tambah lomba bergengsi baru

### API Routes
- `POST /api/admin/competitions` - Create lomba
- `PUT /api/admin/competitions` - Update lomba
- `DELETE /api/admin/competitions?id=xxx` - Delete lomba
- `POST /api/admin/prestigious-competitions` - Create lomba bergengsi
- `PUT /api/admin/prestigious-competitions` - Update lomba bergengsi
- `DELETE /api/admin/prestigious-competitions?id=xxx` - Delete lomba bergengsi

## Database Schema

### Table: competition
- id, name, slug, type, organizer, description
- participant, fee, location, deadline
- registrationUrl, logoUrl
- likes, views, isPublished
- createdAt, updatedAt

### Table: prestigious_competition
- id, name, slug, category, participant
- organizer, requirement, deadline, status
- logoUrl, stars, isPublished
- createdAt, updatedAt

### Table: user (updated)
- Added `role` field (default: "user")
- Admin users have role = "admin"

## Auth & Protection

Admin routes dilindungi dengan:
- Layout admin cek `isAdmin()` - redirect ke `/` jika bukan admin
- API routes butuh `requireAdmin()` - throw error jika bukan admin

## Middleware

File `proxy.ts` melakukan routing subdomain:
- Request ke `admin.lvh.me:3000` → rewrite ke `/admin/*`
- Request ke `app.lvh.me:3000` → rewrite ke `/app/*`
- Request ke `/login` → redirect ke auth host dengan callbackURL

## Next Steps

1. **Jalankan migration**: `npm run db:migrate`
2. **Set admin role**: Update user role di database ke "admin"
   ```sql
   UPDATE "user" SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
3. **Test admin panel**: Akses `http://admin.lvh.me:3000`
4. Implementasi form edit (saat ini baru tambah)
5. Integrasi upload logo (R2)
6. Update page `/lomba` dan `/lomba-bergengsi` untuk fetch dari database
