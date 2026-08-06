DELETE FROM "saved_scholarship" WHERE "scholarship_id" IN ('beasiswa-prestasi-nusantara', 'beasiswa-tahfidz-muda', 'beasiswa-riset-pascasarjana', 'beasiswa-atlet-berprestasi', 'beasiswa-anak-negeri');
--> statement-breakpoint
DELETE FROM "scholarship" WHERE "id" IN ('beasiswa-prestasi-nusantara', 'beasiswa-tahfidz-muda', 'beasiswa-riset-pascasarjana', 'beasiswa-atlet-berprestasi', 'beasiswa-anak-negeri') OR "slug" IN ('beasiswa-prestasi-nusantara', 'beasiswa-tahfidz-muda', 'beasiswa-riset-pascasarjana', 'beasiswa-atlet-berprestasi', 'beasiswa-anak-negeri');
