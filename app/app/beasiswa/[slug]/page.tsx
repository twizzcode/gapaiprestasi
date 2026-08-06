import { ArrowBigLeftDashIcon, ArrowUpRight01Icon, File01Icon, Link05Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { and, eq } from "drizzle-orm"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ScholarshipDetailTabs, isScholarshipTab, type ScholarshipTab } from "@/components/scholarship/detail/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar as UISidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { ScholarshipDetailHeader } from "@/components/scholarship-detail-header"
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineDot, TimelineHeader, TimelineItem, TimelineTime, TimelineTitle } from "@/components/ui/timeline"
import { savedScholarship, scholarship as scholarshipTable } from "@/db/schema"
import { institutionLabel, statusClassNames, type Scholarship } from "@/data/scholarships"
import { getSession } from "@/lib/auth-utils"
import { db } from "@/db"
import { getPublishedScholarship, getPublishedScholarshipSlugs } from "@/lib/scholarship-db"

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string }>
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-4 md:p-5">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 text-sm leading-6 text-muted-foreground">{children}</div>
    </section>
  )
}

function InstitutionValue({ universities }: { universities: string[] }) {
  if (universities.length === 0) return "Semua Universitas *"

  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {institutionLabel(universities)}
        <HugeiconsIcon icon={Link05Icon} className="size-4" />
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Daftar Universitas</DialogTitle>
          <DialogDescription>Universitas yang terdaftar untuk beasiswa ini.</DialogDescription>
        </DialogHeader>
        <ul className="max-h-[60vh] list-disc space-y-2 overflow-y-auto pl-5 text-sm text-muted-foreground">
          {universities.map((university) => <li key={university}>{university}</li>)}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

function SummaryTab({ scholarship }: { scholarship: Scholarship }) {
  const fields = [
    ["Penyelenggara", scholarship.organizer],
    ["Jenjang", scholarship.levels.length ? scholarship.levels.join(", ") : "-"],
    ["Instansi", <InstitutionValue key="institution" universities={scholarship.universities} />],
    ["Tipe", scholarship.type],
    ["Deadline", scholarship.deadline],
    ["Status", <Badge key="status" className={statusClassNames[scholarship.status]} variant="secondary">{scholarship.status}</Badge>],
  ] satisfies Array<[string, React.ReactNode]>

  return (
    <Card title="Ringkasan">
      <p>{scholarship.summary}</p>
      <Separator className="my-4" />
      <dl className="grid gap-3">
        {fields.map(([label, value]) => (
          <div key={label} className="grid gap-1 sm:grid-cols-[10rem_1fr]">
            <dt className="font-medium text-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function detailFieldsFromDescription(description: string) {
  try {
    const fields = JSON.parse(description) as Array<{ title?: string; content?: string }>
    if (Array.isArray(fields)) return fields.map((field) => ({ title: field.title ?? "", content: field.content ?? "" }))
  } catch {
    return description ? [{ title: "Detail Beasiswa", content: description }] : []
  }

  return description ? [{ title: "Detail Beasiswa", content: description }] : []
}

function DetailTab({ scholarship }: { scholarship: Scholarship }) {
  return <div className="grid gap-4">{detailFieldsFromDescription(scholarship.description).map((field, index) => <Card key={index} title={field.title}><p className="whitespace-pre-line">{field.content}</p></Card>)}</div>
}

function requirementFieldsFromItems(items: Scholarship["requirements"]) {
  return items.map((item) => typeof item === "string" ? { title: "Persyaratan", content: item } : item)
}

function RequirementsTab({ scholarship }: { scholarship: Scholarship }) {
  return <div className="grid gap-4">{requirementFieldsFromItems(scholarship.requirements).map((field, index) => <Card key={index} title={field.title}>{field.content && <p className="whitespace-pre-line">{field.content}</p>}</Card>)}</div>
}

function SchemesTab({ scholarship }: { scholarship: Scholarship }) {
  return <div className="grid gap-4">{scholarship.schemes.map((scheme) => <Card key={scheme.title} title={scheme.title}><p className="whitespace-pre-line">{scheme.description}</p></Card>)}</div>
}

function TimelineTab({ scholarship }: { scholarship: Scholarship }) {
  return (
    <section className="rounded-xl border bg-card p-4 md:p-5">
      <Timeline activeIndex={0}>
        {scholarship.timeline.map((item) => (
          <TimelineItem key={item.title}>
            <TimelineDot />
            <TimelineConnector />
            <TimelineContent>
              <TimelineHeader>
                <TimelineTitle>{item.title}</TimelineTitle>
                <TimelineTime>{item.date}</TimelineTime>
              </TimelineHeader>
              <TimelineDescription className="mt-2 leading-6">{item.description}</TimelineDescription>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  )
}

function Sidebar({ scholarship }: { scholarship: Scholarship }) {
  const items = [...scholarship.documents.map((item) => ({ title: item.title, url: item.url, meta: item.type })), ...scholarship.links.map((item) => ({ ...item, meta: "Link" }))]

  return (
    <aside className="sticky top-[calc(var(--header-height)+1rem)] hidden h-[calc(100svh-var(--header-height)-2rem)] lg:block">
      <UISidebar side="right" collapsible="none" className="h-full w-full rounded-xl border bg-card p-4 text-card-foreground">
        <SidebarHeader className="px-2 pt-0 pb-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">Dokumen Beasiswa</h2>
            <p className="text-sm text-muted-foreground">Dokumen dan link penting.</p>
          </div>
        </SidebarHeader>
        <SidebarContent className="gap-4 overflow-auto px-0 pt-2">
          <SidebarMenu>
            {items.map((item) => (
              <SidebarMenuItem key={item.title}>
                <div className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
                  <Link className="flex min-w-0 flex-1 items-center gap-3" href={item.url} target={item.url === "#" ? undefined : "_blank"} rel={item.url === "#" ? undefined : "noreferrer"}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <HugeiconsIcon icon={File01Icon} strokeWidth={2} className="size-5" />
                    </span>
                    <span className="grid min-w-0 flex-1 gap-1">
                      <span className="truncate text-sm">{item.title}</span>
                      <span className="text-xs text-muted-foreground">{item.meta}</span>
                    </span>
                  </Link>
                  <Link href={item.url} target={item.url === "#" ? undefined : "_blank"} rel={item.url === "#" ? undefined : "noreferrer"} className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-card hover:bg-muted" aria-label="Buka dokumen">
                    <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                  </Link>
                </div>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </UISidebar>
    </aside>
  )
}

export async function generateStaticParams() {
  const scholarships = await getPublishedScholarshipSlugs()
  return scholarships.map((scholarship) => ({ slug: scholarship.slug }))
}

export async function generateMetadata({ params }: Pick<PageProps, "params">): Promise<Metadata> {
  const { slug } = await params
  const scholarship = await getPublishedScholarship(slug)
  if (!scholarship) return {}

  return { title: scholarship.title, description: scholarship.summary }
}

export default async function Page({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const scholarship = await getPublishedScholarship(slug)
  if (!scholarship) notFound()

  const activeTab = isScholarshipTab(query.tab) ? query.tab : "summary"
  const session = await getSession()
  const saved = session
    ? await db
        .select({ id: savedScholarship.scholarshipId })
        .from(savedScholarship)
        .innerJoin(scholarshipTable, eq(savedScholarship.scholarshipId, scholarshipTable.id))
        .where(and(eq(savedScholarship.userId, session.user.id), eq(scholarshipTable.slug, slug)))
        .limit(1)
    : []
  const content = {
    summary: <SummaryTab scholarship={scholarship} />,
    detail: <DetailTab scholarship={scholarship} />,
    requirements: <RequirementsTab scholarship={scholarship} />,
    schemes: <SchemesTab scholarship={scholarship} />,
    timeline: <TimelineTab scholarship={scholarship} />,
  } satisfies Record<ScholarshipTab, React.ReactNode>

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div>
        <Button nativeButton={false} variant="outline" render={<Link href="/beasiswa" />}>
          <HugeiconsIcon icon={ArrowBigLeftDashIcon} className="size-4" />
          Kembali
        </Button>
      </div>
      <ScholarshipDetailHeader scholarship={scholarship} initialSaved={saved.length > 0} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <main className="min-w-0 space-y-4">
          <ScholarshipDetailTabs basePath={`/beasiswa/${scholarship.slug}`} activeTab={activeTab} />
          {content[activeTab]}
        </main>
        <Sidebar scholarship={scholarship} />
      </div>
    </div>
  )
}
