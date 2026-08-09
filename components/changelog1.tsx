import { ArrowUpRight } from "lucide-react"
import Image from "next/image"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type ChangelogEntry = {
  version: string
  date: string
  title: string
  description: string
  items?: string[]
  image?: string
  button?: {
    url: string
    text: string
  }
}

export interface Changelog1Props {
  className?: string
  title?: string
  description?: string
  entries?: ChangelogEntry[]
}

export const defaultEntries: ChangelogEntry[] = [
  {
    version: "Version 1.0.1",
    date: "August 9, 2026",
    title: "Filter jenjang dan theme default",
    description:
      "Perbaikan sinkronisasi jenjang sidebar, filter peserta lomba, dan default theme light.",
    items: [
      "Samakan sumber urutan jenjang sidebar dan filter peserta lomba",
      "Tambah dukungan peserta Umum di lomba agar tetap tampil di semua jenjang",
      "Hapus pilihan Umum dari filter lomba bergengsi dan reset ke Semua saat sidebar memilih Umum",
      "Ubah default theme ke light dan matikan system preference",
    ],
  },
  {
    version: "Version 0.1.0-beta.1",
    date: "August 6, 2026",
    title: "Security audit fixes and training feature",
    description:
      "Perbaikan keamanan hasil audit lengkap, penambahan fitur pelatihan, beasiswa management, dan polish UI/UX untuk stabilitas beta.",
    items: [
      "Tambah fitur pelatihan lengkap dengan submit, like, save, review, dan admin management",
      "Tambah management beasiswa dengan editors, sidebar edits, dan starring per-user",
      "Tambah member role management untuk kontrol akses admin",
      "Perbaiki admin sidebar Dashboard link dari / ke /admin",
      "Tambah requireAdmin() guards di semua admin server actions (lomba, lomba bergengsi, beasiswa, pelatihan)",
      "Tambah filter approved content di public routes dan API interactions",
      "Implementasi per-user starring/saving dengan auth guards untuk beasiswa dan lomba bergengsi",
      "Perbaiki admin API error handling agar tidak swallow auth errors jadi 500",
      "Tambah safe JSON parsing untuk localStorage starred state",
      "Perbaiki persist sidebar document dan link edits untuk beasiswa",
      "Tambah clamp pagination offset untuk prevent negative values",
      "Preserve admin context di prestigious competition edit/create actions",
      "Polish competition detail view, modal, loading states, dan browsing flow",
      "Refactor competition detail modules untuk struktur lebih bersih",
      "Update navigation UI, app shell, dan dokumentasi internal",
      "Perbaiki production login host redirect untuk better-auth",
    ],
  },
  {
    version: "Version 0.1.0-beta.0",
    date: "Beta release",
    title: "Competition and prestigious competition updates",
    description:
      "Update pengembangan sebelum rilis stabil 1.0.0 untuk alur lomba, lomba bergengsi, admin, API, dan database.",
    items: [
      "Tambah dashboard admin untuk mengelola lomba dan lomba bergengsi",
      "Tambah halaman detail, edit, loading state, tabel, dan tombol buat untuk lomba bergengsi",
      "Tambah dukungan file, penyimpanan, dan data peserta untuk lomba bergengsi",
      "Tambah API kompetisi untuk view, save, like, upload file, dan review admin",
      "Tambah schema database untuk payload lomba, simpan lomba, dan engagement",
      "Perbaiki alur browse lomba dengan detail modal, halaman simpan, loading state, dan form submit",
      "Rapikan struktur komponen detail kompetisi, navigasi, sidebar, dan dokumentasi internal",
    ],
  },
  {
    version: "Version 0.0.1",
    date: "Initial development",
    title: "Initial app foundation",
    description:
      "Fondasi awal Gapai Prestasi untuk eksplorasi lomba, beasiswa, panduan, dan detail kompetisi.",
    items: [
      "Tambah struktur route aplikasi utama",
      "Tambah layout dasar, sidebar, header, dan theme provider",
      "Tambah halaman lomba bergengsi, beasiswa, panduan, dan pengaturan",
      "Tambah komponen detail kompetisi dan mock data awal",
      "Siapkan konfigurasi Next.js, Tailwind, shadcn, lint, dan typecheck",
    ],
  },
]

const Changelog1 = ({
  title = "Changelog",
  description = "Riwayat perubahan Gapai Prestasi sebelum rilis stabil 1.0.0.",
  entries = defaultEntries,
  className,
}: Changelog1Props) => {
  return (
    <section className={cn("py-32", className)}>
      <div className="container">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl">
            {title}
          </h1>
          <p className="mb-6 text-base text-muted-foreground md:text-lg">
            {description}
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-3xl space-y-16 md:mt-24 md:space-y-24">
          {entries.map((entry, index) => (
            <div
              key={index}
              className="relative flex flex-col gap-4 md:flex-row md:gap-16"
            >
              <div className="sticky top-20 flex h-min w-64 shrink-0 items-center gap-4 md:top-24">
                <Badge variant="secondary" className="text-xs">
                  {entry.version}
                </Badge>
                <span className="text-xs font-medium text-muted-foreground">
                  {entry.date}
                </span>
              </div>
              <div className="flex flex-col">
                <h2 className="mb-3 text-lg leading-tight font-bold text-foreground/90 md:text-2xl">
                  {entry.title}
                </h2>
                <p className="text-sm text-muted-foreground md:text-base">
                  {entry.description}
                </p>
                {entry.items && entry.items.length > 0 && (
                  <ul className="mt-4 ml-4 space-y-1.5 text-sm text-muted-foreground md:text-base">
                    {entry.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="list-disc">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {entry.image && (
                  <Image
                    src={entry.image}
                    alt={`${entry.version} visual`}
                    className="mt-8 w-full rounded-lg object-cover"
                    width={1280}
                    height={720}
                    unoptimized
                  />
                )}
                {entry.button && (
                  <Button
                    variant="link"
                    className="mt-4 self-end"
                    render={<a href={entry.button.url} target="_blank" />}
                    nativeButton={false}
                  >
                    {entry.button.text}
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export { Changelog1 }
