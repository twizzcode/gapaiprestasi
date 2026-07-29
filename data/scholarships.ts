export const statusClassNames = {
  Terbuka: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Berlangsung: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Ditutup: "bg-muted text-muted-foreground",
} as const

export type Scholarship = {
  slug: string
  title: string
  levels: string[]
  badges?: string[]
  type: string
  sktm: string
  universities: string[]
  organizer: string
  basis: string
  deadline: string
  status: keyof typeof statusClassNames
  stars: number
  summary: string
  description: string
  officialWebsite?: string
  requirements: Array<string | { title: string; content: string }>
  schemes: Array<{ title: string; description: string }>
  documents: Array<{ title: string; url: string; type: string }>
  links: Array<{ title: string; url: string }>
  timeline: Array<{ title: string; date: string; description: string }>
  years?: Record<number, ScholarshipYear>
  isPublished?: boolean
}

export type ScholarshipYear = Omit<Scholarship, "slug" | "stars" | "documents" | "links" | "years">

export const scholarships = [
  {
    slug: "beasiswa-prestasi-nusantara",
    title: "Beasiswa Prestasi Nusantara",
    levels: ["SMA", "Diploma", "Sarjana"],
    type: "Full",
    sktm: "Tidak",
    universities: ["Universitas Indonesia (UI)", "Universitas Gadjah Mada (UGM)", "Institut Teknologi Bandung (ITB)", "Universitas Negeri Semarang (UNNES)", "Universitas Airlangga (UNAIR)", "Universitas Brawijaya (UB)", "Universitas Padjadjaran (UNPAD)", "Universitas Diponegoro (UNDIP)", "Universitas Sebelas Maret (UNS)"],
    organizer: "Yayasan Prestasi Nusantara",
    basis: "Prestasi",
    deadline: "31 Agustus 2026",
    status: "Terbuka",
    stars: 128,
    summary: "Program beasiswa penuh untuk pelajar dan mahasiswa berprestasi akademik maupun non-akademik.",
    description: "Beasiswa Prestasi Nusantara mendukung biaya pendidikan, pembinaan, dan pengembangan prestasi penerima beasiswa.",
    requirements: ["Warga Negara Indonesia", "Memiliki prestasi akademik atau non-akademik", "Tidak sedang menerima beasiswa penuh lain", "Melampirkan bukti prestasi"],
    schemes: [{ title: "Full scholarship", description: "Bantuan biaya pendidikan penuh sampai akhir periode program." }, { title: "Pembinaan", description: "Mentoring berkala dan kelas pengembangan diri." }],
    documents: [{ title: "Panduan Beasiswa", url: "#", type: "PDF" }, { title: "Template Surat Rekomendasi", url: "#", type: "DOC" }],
    links: [{ title: "Pendaftaran", url: "#" }, { title: "Pengumuman", url: "#" }],
    timeline: [{ title: "Pendaftaran", date: "1-31 Agustus 2026", description: "Lengkapi formulir dan dokumen pendaftaran." }, { title: "Seleksi Administrasi", date: "September 2026", description: "Verifikasi dokumen dan kelayakan peserta." }, { title: "Pengumuman", date: "Oktober 2026", description: "Hasil seleksi diumumkan melalui kanal resmi." }],
  },
  {
    slug: "beasiswa-tahfidz-muda",
    title: "Beasiswa Tahfidz Muda",
    levels: ["SMP", "SMA"],
    type: "Sebagian",
    sktm: "Ya",
    universities: [],
    organizer: "Rumah Tahfidz Indonesia",
    basis: "Tahfidz",
    deadline: "12 September 2026",
    status: "Terbuka",
    stars: 86,
    summary: "Beasiswa untuk pelajar penghafal Al-Qur'an dengan dukungan biaya pendidikan sebagian.",
    description: "Program ini membantu pelajar tahfidz menjaga capaian hafalan sekaligus melanjutkan pendidikan formal.",
    requirements: ["Minimal hafalan 5 juz", "Melampirkan surat keterangan sekolah", "Melampirkan SKTM", "Mengikuti tes hafalan"],
    schemes: [{ title: "Bantuan biaya", description: "Bantuan sebagian biaya pendidikan per semester." }, { title: "Mentoring tahfidz", description: "Setoran dan evaluasi hafalan berkala." }],
    documents: [{ title: "Panduan Tahfidz", url: "#", type: "PDF" }],
    links: [{ title: "Formulir Pendaftaran", url: "#" }],
    timeline: [{ title: "Pendaftaran", date: "Agustus-September 2026", description: "Pengumpulan berkas dan video hafalan." }, { title: "Tes Hafalan", date: "September 2026", description: "Tes hafalan bersama penguji." }],
  },
  {
    slug: "beasiswa-riset-pascasarjana",
    title: "Beasiswa Riset Pascasarjana",
    levels: ["Magister", "Doctor"],
    type: "Full",
    sktm: "Tidak",
    universities: ["Institut Teknologi Bandung (ITB)"],
    organizer: "Kementerian Pendidikan Tinggi",
    basis: "Riset",
    deadline: "20 Oktober 2026",
    status: "Ditutup",
    stars: 64,
    summary: "Beasiswa riset untuk mahasiswa pascasarjana dengan proposal penelitian unggulan.",
    description: "Program berfokus pada dukungan riset, publikasi ilmiah, dan kolaborasi akademik.",
    requirements: ["Mahasiswa aktif pascasarjana", "Memiliki proposal riset", "Surat rekomendasi pembimbing", "Publikasi atau portofolio riset"],
    schemes: [{ title: "Dana riset", description: "Pendanaan riset dan publikasi." }, { title: "Konferensi", description: "Dukungan presentasi ilmiah." }],
    documents: [{ title: "Template Proposal", url: "#", type: "DOC" }],
    links: [{ title: "Portal Riset", url: "#" }],
    timeline: [{ title: "Submit Proposal", date: "20 Oktober 2026", description: "Batas akhir unggah proposal." }, { title: "Review", date: "November 2026", description: "Penilaian proposal oleh reviewer." }],
  },
  {
    slug: "beasiswa-atlet-berprestasi",
    title: "Beasiswa Atlet Berprestasi",
    levels: ["SMA", "Sarjana", "Profesi"],
    type: "Mentoring",
    sktm: "Ya",
    universities: ["Universitas Gadjah Mada (UGM)", "Universitas Negeri Yogyakarta (UNY)", "Universitas Negeri Semarang (UNNES)"],
    organizer: "Komite Olahraga Nasional Indonesia",
    basis: "Olahraga",
    deadline: "5 November 2026",
    status: "Terbuka",
    stars: 52,
    summary: "Program mentoring dan dukungan pendidikan untuk atlet pelajar dan mahasiswa.",
    description: "Beasiswa ini membantu atlet menjaga performa olahraga sambil menyelesaikan pendidikan.",
    requirements: ["Memiliki prestasi olahraga", "Surat rekomendasi pelatih", "Komitmen mengikuti pembinaan", "Melampirkan SKTM"],
    schemes: [{ title: "Mentoring", description: "Pendampingan akademik dan karier atlet." }, { title: "Kompetisi", description: "Akses informasi kompetisi dan try out." }],
    documents: [{ title: "Form Prestasi Atlet", url: "#", type: "PDF" }],
    links: [{ title: "Daftar Program", url: "#" }],
    timeline: [{ title: "Pendaftaran", date: "Oktober-November 2026", description: "Input prestasi dan dokumen atlet." }, { title: "Wawancara", date: "November 2026", description: "Validasi komitmen peserta." }],
  },
  {
    slug: "beasiswa-anak-negeri",
    title: "Beasiswa Anak Negeri",
    levels: ["SD", "SMP", "SMA"],
    type: "Sebagian",
    sktm: "Ya",
    universities: [],
    organizer: "Yayasan Anak Negeri",
    basis: "Ekonomi",
    deadline: "18 Desember 2026",
    status: "Terbuka",
    stars: 41,
    summary: "Beasiswa bantuan pendidikan untuk siswa dari keluarga kurang mampu.",
    description: "Program mendukung kebutuhan dasar pendidikan, perlengkapan sekolah, dan pendampingan belajar.",
    requirements: ["Siswa aktif SD/SMP/SMA", "Melampirkan SKTM", "Surat keterangan sekolah", "Bersedia mengikuti monitoring"],
    schemes: [{ title: "Bantuan pendidikan", description: "Bantuan sebagian biaya dan perlengkapan sekolah." }],
    documents: [{ title: "Daftar Dokumen", url: "#", type: "PDF" }],
    links: [{ title: "Pendaftaran", url: "#" }],
    timeline: [{ title: "Pendaftaran", date: "November-Desember 2026", description: "Pengumpulan dokumen siswa." }, { title: "Verifikasi", date: "Desember 2026", description: "Kunjungan atau validasi data." }],
  },
] satisfies Scholarship[]

export function institutionLabel(universities: string[]) {
  if (universities.length === 0) return "Semua Universitas"
  if (universities.length === 1) return universities[0]

  return `${universities.length} universitas`
}

export function getScholarship(slug: string) {
  return scholarships.find((scholarship) => scholarship.slug === slug)
}
