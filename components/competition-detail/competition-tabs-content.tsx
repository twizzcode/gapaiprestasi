import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineDot, TimelineHeader, TimelineItem, TimelineTime, TimelineTitle } from "@/components/ui/timeline"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition-detail/types"
import { fileSizeLabel, formatDate, formatDateRange } from "./competition-utils"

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

function statusFromDeadline(date?: string) {
  if (!date) return "Belum ada deadline"

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)

  return target >= today ? "Dibuka" : "Tutup"
}

function EmptyState({ title, action }: { title: string; action?: string }) {
  return (
    <div className="rounded-xl border bg-card p-6 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">Sambil menunggu data resmi, lihat arsip tahun sebelumnya atau tambahkan informasi.</p>
      {action && <Button className="mt-4" variant="outline">{action}</Button>}
    </div>
  )
}

export function CompetitionSummaryTab({ program, year }: Props) {
  const fields = [
    ["Kategori", program.category.join(", ")],
    ["Peserta", year.eligibility.participantFormat],
    ["Penyelenggara", program.organizer.name],
    ["Informasi Tambahan", year.eligibility.summary],
    ["Deadline", year.nearestDeadline?.date ? formatDate(year.nearestDeadline.date) : "Belum tersedia"],
    ["Status", statusFromDeadline(year.nearestDeadline?.date)],
  ]

  return (
    <div className="rounded-xl border bg-card px-4 md:px-5">
      <Card title="Tentang Program">
        <p>{year.summary}</p>
        <Separator className="my-4" />
        <dl className="grid gap-3">
          {fields.map(([label, value]) => (
            <div key={label} className="grid gap-1 sm:grid-cols-[11rem_1fr]">
              <dt className="font-medium text-foreground">{label}</dt>
              <dd>{label === "Status" ? <Badge variant="secondary">{value}</Badge> : value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  )
}

export function CompetitionDetailTab({ year }: Props) {
  const sections = (() => {
    try {
      const parsed = JSON.parse(year.description ?? "") as Array<{ title: string; content: string }>
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })()

  if (!sections.length) return <EmptyState title="Detail program belum tersedia" action="Tambah Informasi" />

  return (
    <div className="space-y-3">
      {sections.map((section) => (
        <section key={section.title} className="rounded-xl border bg-card p-4">
          <h2 className="text-base font-semibold">{section.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{section.content}</p>
        </section>
      ))}
    </div>
  )
}

export function CompetitionSchemesTab({ year }: { year: CompetitionYear }) {
  if (!year.schemes.length) return <EmptyState title="Cabang belum tersedia" action="Laporkan Perubahan" />

  return (
    <div className="grid gap-4">
      {year.schemes.map((scheme) => (
        <article key={scheme.id} className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">{scheme.shortName}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{scheme.name}</p>
          <Separator className="my-3" />
          <p className="text-sm leading-6 text-muted-foreground">{scheme.description}</p>
        </article>
      ))}
    </div>
  )
}

export function CompetitionGuideTab({ year }: { year: CompetitionYear }) {
  return (
    <div className="space-y-4">
      {year.registrationMethod !== "direct" && (
        <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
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

function timelineActiveIndex(year: CompetitionYear) {
  const now = Date.now()
  const activeIndex = year.timeline.findIndex((item) => {
    const start = item.startDate ? new Date(item.startDate).getTime() : Number.POSITIVE_INFINITY
    const end = item.endDate ? new Date(item.endDate).getTime() : start

    return start <= now && now <= end
  })

  if (activeIndex !== -1) return activeIndex

  return year.timeline.reduce((latestIndex, item, index) => {
    const end = item.endDate ?? item.startDate
    if (!end || new Date(end).getTime() > now) return latestIndex

    return index
  }, -1)
}

export function CompetitionTimelineTab({ year }: { year: CompetitionYear }) {
  if (!year.timeline.length) return <EmptyState title="Timeline belum diumumkan" action={`Lihat Tahun ${year.year - 1}`} />

  return (
    <section className="rounded-xl border bg-card p-4 md:p-5" aria-label={`Timeline ${year.year}`}>
      <Timeline activeIndex={timelineActiveIndex(year)}>
        {year.timeline.map((item) => (
          <TimelineItem key={item.id}>
            <TimelineDot />
            <TimelineConnector />
            <TimelineContent>
              <TimelineHeader>
                <TimelineTitle>{item.title}</TimelineTitle>
                <TimelineTime>{formatDateRange(item.startDate, item.endDate)}</TimelineTime>
              </TimelineHeader>
              {item.description && <TimelineDescription className="mt-2 leading-6">{item.description}</TimelineDescription>}
              {item.sourceUrl && <Link className="mt-2 inline-block text-sm underline underline-offset-4" href={item.sourceUrl} target="_blank" rel="noreferrer">Lihat pengumuman resmi</Link>}
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  )
}

export function CompetitionDocumentsTab({ year }: { year: CompetitionYear }) {
  if (!year.documents.length) return <EmptyState title="Dokumen Kompetisi belum tersedia" action="Tambahkan Informasi" />

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold tracking-tight">Dokumen Kompetisi</h2>
      {year.documents.map((document) => (
        <article key={document.id} className="rounded-xl border bg-card p-4">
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
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">{["Semua", "Belum Terjawab", "Terjawab", "Tahun Aktif", "Kampus Saya", "Terbaru", "Terpopuler"].map((filter) => <Badge key={filter} variant="secondary">{filter}</Badge>)}</div>
        <div className="flex flex-wrap gap-2"><Button>Buat Topik</Button><Button variant="outline">Ajukan Pertanyaan</Button><Button variant="outline">Cari Tim</Button></div>
      </div>
      {!topics.length ? <EmptyState title="Belum ada diskusi" action="Buat Diskusi" /> : topics.map((topic) => (
        <article key={topic.id} className="rounded-xl border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{topic.category}</Badge>{topic.isAnswered && <Badge>Terjawab</Badge>}{topic.authorBadge && <Badge variant="outline">{topic.authorBadge}</Badge>}</div>
          <h2 className="mt-3 font-semibold">{topic.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{topic.authorName} · {formatDate(topic.createdAt)} · {topic.replies} balasan · {topic.views} dilihat{topic.universityName ? ` · ${topic.universityName}` : ""}</p>
        </article>
      ))}
    </div>
  )
}
