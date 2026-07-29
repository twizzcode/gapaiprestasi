CREATE TABLE "scholarship" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"levels" jsonb NOT NULL,
	"type" text NOT NULL,
	"sktm" text NOT NULL,
	"universities" jsonb NOT NULL,
	"organizer" text NOT NULL,
	"basis" text NOT NULL,
	"deadline" text NOT NULL,
	"status" text NOT NULL,
	"stars" integer DEFAULT 0 NOT NULL,
	"summary" text NOT NULL,
	"description" text NOT NULL,
	"requirements" jsonb NOT NULL,
	"schemes" jsonb NOT NULL,
	"documents" jsonb NOT NULL,
	"links" jsonb NOT NULL,
	"timeline" jsonb NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "scholarship_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
INSERT INTO "scholarship" ("id", "slug", "title", "levels", "type", "sktm", "universities", "organizer", "basis", "deadline", "status", "stars", "summary", "description", "requirements", "schemes", "documents", "links", "timeline") VALUES
('beasiswa-prestasi-nusantara', 'beasiswa-prestasi-nusantara', 'Beasiswa Prestasi Nusantara', '["SMA","Diploma","Sarjana"]', 'Full', 'Tidak', '["Universitas Indonesia (UI)","Universitas Gadjah Mada (UGM)","Institut Teknologi Bandung (ITB)","Universitas Negeri Semarang (UNNES)","Universitas Airlangga (UNAIR)","Universitas Brawijaya (UB)","Universitas Padjadjaran (UNPAD)","Universitas Diponegoro (UNDIP)","Universitas Sebelas Maret (UNS)"]', 'Yayasan Prestasi Nusantara', 'Prestasi', '31 Agustus 2026', 'Terbuka', 128, 'Program beasiswa penuh untuk pelajar dan mahasiswa berprestasi akademik maupun non-akademik.', 'Beasiswa Prestasi Nusantara mendukung biaya pendidikan, pembinaan, dan pengembangan prestasi penerima beasiswa.', '["Warga Negara Indonesia","Memiliki prestasi akademik atau non-akademik","Tidak sedang menerima beasiswa penuh lain","Melampirkan bukti prestasi"]', '[{"title":"Full scholarship","description":"Bantuan biaya pendidikan penuh sampai akhir periode program."},{"title":"Pembinaan","description":"Mentoring berkala dan kelas pengembangan diri."}]', '[{"title":"Panduan Beasiswa","url":"#","type":"PDF"},{"title":"Template Surat Rekomendasi","url":"#","type":"DOC"}]', '[{"title":"Pendaftaran","url":"#"},{"title":"Pengumuman","url":"#"}]', '[{"title":"Pendaftaran","date":"1-31 Agustus 2026","description":"Lengkapi formulir dan dokumen pendaftaran."},{"title":"Seleksi Administrasi","date":"September 2026","description":"Verifikasi dokumen dan kelayakan peserta."},{"title":"Pengumuman","date":"Oktober 2026","description":"Hasil seleksi diumumkan melalui kanal resmi."}]');
