import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition-detail/types"
import { fileSizeLabel, formatDate, formatDateRange, registrationMethodLabels, timelineStatusLabels } from "./competition-utils"

type Props = {
  program: CompetitionProgram
  year: CompetitionYear
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b py-5 last:border-b-0">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 text-sm leading-6 text-muted-foreground">{children}</div>
    </section>
  )
}

function EmptyState({ title, action }: { title: string; action?: string }) {
  return (
    <div className="border-b py-6 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">Sambil menunggu data resmi, lihat arsip tahun sebelumnya atau tambahkan informasi.</p>
      {action && <Button className="mt-4" variant="outline">{action}</Button>}
    </div>
  )
}

export function CompetitionSummaryTab({ program, year }: Props) {
  const eligibility = year.eligibility

  return (
    <div className="space-y-4">
      <Card title="Tentang Program">
        <p>{year.summary}</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-foreground">Penyelenggara</dt><dd>{program.organizer.name}</dd></div>
          <div><dt className="text-foreground">Tingkat</dt><dd>{program.level}</dd></div>
          <div><dt className="text-foreground">Peserta</dt><dd>{eligibility.educationLevels?.join(", ")}</dd></div>
          <div><dt className="text-foreground">Tahun</dt><dd>{year.year}</dd></div>
        </dl>
      </Card>
      <Card title="Informasi Utama">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-foreground">Jenis peserta</dt><dd>{program.category.join(", ")}</dd></div>
          <div><dt className="text-foreground">Format peserta</dt><dd>{eligibility.participantFormat === "team" ? "Tim" : "Individu"}</dd></div>
          <div><dt className="text-foreground">Mekanisme pendaftaran</dt><dd>{registrationMethodLabels[year.registrationMethod]}</dd></div>
          <div><dt className="text-foreground">Biaya pendaftaran</dt><dd>Gratis</dd></div>
          <div><dt className="text-foreground">Tahun penyelenggaraan</dt><dd>{program.availableYears.join(", ")}</dd></div>
          <div><dt className="text-foreground">Deadline utama</dt><dd>{formatDate(year.nearestDeadline?.date)}</dd></div>
        </dl>
      </Card>
      <Card title="Persyaratan Khusus">
        <p>{eligibility.summary}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          <li>Jumlah tim {eligibility.teamSizeMin}–{eligibility.teamSizeMax} orang</li>
          <li>Semester maksimal {eligibility.semesterMax}</li>
          <li>{eligibility.requiresSupervisor ? "Wajib dosen pembimbing" : "Dosen pembimbing tidak wajib"}</li>
          <li>{eligibility.requiresInternalSelection ? "Wajib seleksi internal" : "Tanpa seleksi internal"}</li>
          {eligibility.additionalRequirements?.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </Card>
      <Card title="Tahapan Singkat">
        <ol className="grid gap-2 sm:grid-cols-2">
          {["Seleksi internal kampus", "Pembentukan tim", "Penyusunan proposal", "Pengusulan oleh kampus", "Seleksi nasional", "Final"].map((step, index) => <li key={step}>{index + 1}. {step}</li>)}
        </ol>
      </Card>
      <Card title="Benefit">
        <ul className="grid gap-2 sm:grid-cols-2">
          {["Pendanaan", "Sertifikat nasional", "Medali", "Pengakuan prestasi", "Kesempatan mengikuti final nasional"].map((item) => <li key={item}>{item}</li>)}
        </ul>
      </Card>
    </div>
  )
}

export function CompetitionDetailTab({ program, year }: Props) {
  const sections = ["Latar Belakang", "Tujuan", "Ketentuan Umum", "Ketentuan Peserta", "Ketentuan Tim", "Ketentuan Pembimbing", "Ketentuan Karya atau Proposal", "Sistem Seleksi", "Sistem Penilaian", "Ketentuan Diskualifikasi", "Hadiah dan Penghargaan", "Kontak Penyelenggara"]

  return (
    <div className="space-y-3">
      {sections.map((section) => (
        <details key={section} className="border-b py-4" open={section === "Latar Belakang" || section === "Tujuan"}>
          <summary className="cursor-pointer text-sm font-semibold">{section}</summary>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
            {section === "Kontak Penyelenggara" ? `${program.organizer.name}. Pantau tautan resmi untuk kontak terbaru.` : year.description}
          </p>
        </details>
      ))}
    </div>
  )
}

export function CompetitionSchemesTab({ year }: { year: CompetitionYear }) {
  if (!year.schemes.length) return <EmptyState title={`Cabang ${year.year} belum tersedia`} action="Laporkan Perubahan" />

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {year.schemes.map((scheme) => (
        <article key={scheme.id} className="border-b py-4">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="font-semibold">{scheme.shortName}</h2><p className="text-sm text-muted-foreground">{scheme.name}</p></div>
            <Badge variant="secondary">Tim</Badge>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{scheme.description}</p>
          <Separator className="my-3" />
          <p className="text-sm text-muted-foreground">Anggota {scheme.teamSizeMin}–{scheme.teamSizeMax} orang</p>
          <ul className="mt-2 text-sm text-muted-foreground">{scheme.specialRequirements?.map((item) => <li key={item}>{item}</li>)}</ul>
          <Button className="mt-4" variant="outline">Lihat detail</Button>
        </article>
      ))}
    </div>
  )
}

export function CompetitionGuideTab({ year }: { year: CompetitionYear }) {
  return (
    <div className="space-y-4">
      {year.registrationMethod !== "direct" && (
        <div className="border-b py-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Pendaftaran program ini tidak dilakukan langsung oleh mahasiswa.</p>
          <p className="mt-2">Peserta harus mengikuti seleksi internal dan diusulkan oleh perguruan tinggi.</p>
        </div>
      )}
      <Card title="Pendaftaran Mandiri">
        <ol className="grid gap-2">{["Buka situs resmi", "Buat akun", "Pilih cabang lomba", "Lengkapi data peserta", "Unggah dokumen", "Kirim pendaftaran"].map((item, i) => <li key={item}>{i + 1}. {item}</li>)}</ol>
      </Card>
      <Card title="Pendaftaran Melalui Kampus">
        <ol className="grid gap-2">{["Cari pengumuman seleksi internal kampus", "Bentuk tim", "Tentukan dosen pembimbing", "Daftar seleksi internal", "Lolos seleksi kampus", "Diusulkan oleh operator perguruan tinggi", "Mengikuti seleksi nasional"].map((item, i) => <li key={item}>{i + 1}. {item}</li>)}</ol>
      </Card>
      <Card title="Checklist Persiapan">
        <ul className="grid gap-2 sm:grid-cols-2">{["Kartu mahasiswa", "Surat rekomendasi", "Proposal", "Surat pernyataan", "Data dosen pembimbing", "Portofolio", "Video presentasi"].map((item) => <li key={item}>{item}</li>)}</ul>
      </Card>
    </div>
  )
}

export function CompetitionTimelineTab({ year }: { year: CompetitionYear }) {
  if (!year.timeline.length) return <EmptyState title={`Timeline ${year.year} belum diumumkan`} action={`Lihat Tahun ${year.year - 1}`} />

  return (
    <section className="py-4 md:py-5" aria-label={`Timeline ${year.year}`}>
      <ol className="relative space-y-5 border-l pl-5">
        {year.timeline.map((item) => (
          <li key={item.id} className="relative">
            <span className="absolute -left-[1.65rem] top-1 size-3 rounded-full border bg-background" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">{item.title}</h2>
              <Badge variant={item.status === "cancelled" ? "destructive" : "secondary"}>{timelineStatusLabels[item.status]}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{formatDateRange(item.startDate, item.endDate)}</p>
            {item.description && <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>}
            {item.sourceUrl && <Link className="mt-2 inline-block text-sm underline underline-offset-4" href={item.sourceUrl} target="_blank" rel="noreferrer">Lihat pengumuman resmi</Link>}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function CompetitionDocumentsTab({ year }: { year: CompetitionYear }) {
  if (!year.documents.length) return <EmptyState title={`Dokumen ${year.year} belum tersedia`} action="Tambahkan Informasi" />

  return (
    <div className="space-y-3">
      {year.documents.map((document) => (
        <article key={document.id} className="border-b py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-semibold">{document.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{document.fileType} · {fileSizeLabel(document.fileSize)} · {document.sourceName}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {document.isOfficial ? <Badge>Resmi</Badge> : <Badge variant="outline">Belum diverifikasi</Badge>}
                {document.isVerified && <Badge variant="secondary">Terverifikasi</Badge>}
                {document.year === year.year && <Badge variant="outline">Versi Terbaru</Badge>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button nativeButton={false} variant="outline" render={<Link href={document.url} target="_blank" rel="noreferrer" />}>Buka</Button>
              <Button nativeButton={false} variant="outline" render={<Link href={document.url} target="_blank" rel="noreferrer" />}>Unduh</Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export function CompetitionDiscussionTab({ program, year }: Props) {
  const topics = program.discussions.filter((topic) => topic.year === year.year)

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">{["Semua", "Belum Terjawab", "Terjawab", "Tahun Aktif", "Kampus Saya", "Terbaru", "Terpopuler"].map((filter) => <Badge key={filter} variant="secondary">{filter}</Badge>)}</div>
        <div className="flex flex-wrap gap-2"><Button>Buat Topik</Button><Button variant="outline">Ajukan Pertanyaan</Button><Button variant="outline">Cari Tim</Button></div>
      </div>
      {!topics.length ? <EmptyState title="Belum ada diskusi" action="Buat Diskusi" /> : topics.map((topic) => (
        <article key={topic.id} className="border-b py-4">
          <div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{topic.category}</Badge>{topic.isAnswered && <Badge>Terjawab</Badge>}{topic.authorBadge && <Badge variant="outline">{topic.authorBadge}</Badge>}</div>
          <h2 className="mt-3 font-semibold">{topic.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{topic.authorName} · {formatDate(topic.createdAt)} · {topic.replies} balasan · {topic.views} dilihat{topic.universityName ? ` · ${topic.universityName}` : ""}</p>
        </article>
      ))}
    </div>
  )
}
