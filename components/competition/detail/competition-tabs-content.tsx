import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/empty-state"
import { Separator } from "@/components/ui/separator"
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineDot, TimelineHeader, TimelineItem, TimelineTime, TimelineTitle } from "@/components/ui/timeline"
import { programStatusClassNames, programStatusLabels, statusFromSchedule } from "@/lib/competition/detail/status"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition/detail/types"
import { formatDate, formatDateRange } from "./competition-utils"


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

export function CompetitionSummaryTab({ program, year }: Props) {
  const status = statusFromSchedule(year)
  const fields = [
    ["Kategori", program.category.join(", ")],
    ["Peserta", year.eligibility.participantFormat],
    ["Penyelenggara", program.organizer.name],
    ["Informasi Tambahan", year.eligibility.summary],
    ["Deadline", year.nearestDeadline?.date ? formatDate(year.nearestDeadline.date) : "Belum tersedia"],
    ["Status", status],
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
              <dd>{label === "Status" ? <Badge className={programStatusClassNames[value as keyof typeof programStatusClassNames]} variant="secondary">{programStatusLabels[value as keyof typeof programStatusLabels]}</Badge> : value}</dd>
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

  if (!sections.length) return <EmptyState title="Detail program belum tersedia" description="Sambil menunggu data resmi, lihat arsip tahun sebelumnya atau tambahkan informasi." action="Tambah Informasi" />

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
  if (!year.schemes.length) return <EmptyState title="Cabang belum tersedia" description="Sambil menunggu data resmi, lihat arsip tahun sebelumnya atau tambahkan informasi." action="Laporkan Perubahan" />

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
  if (!year.timeline.length) return <EmptyState title="Timeline belum diumumkan" description="Sambil menunggu data resmi, lihat arsip tahun sebelumnya atau tambahkan informasi." action={`Lihat Tahun ${year.year - 1}`} />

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

// Unused tabs - kept for future reference
// export function CompetitionGuideTab({ year }: { year: CompetitionYear }) { ... }
// export function CompetitionDocumentsTab({ year }: { year: CompetitionYear }) { ... }
// export function CompetitionDiscussionTab({ program, year }: Props) { ... }
