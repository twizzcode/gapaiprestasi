import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowBigLeftDashIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { and, eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { Button } from "@/components/ui/button"
import { CompetitionDetailHeader } from "@/components/competition/detail/competition-detail-header"
import { CompetitionDetailTabs } from "@/components/competition/detail/competition-detail-tabs"
import { isCompetitionTab, type CompetitionTab } from "@/lib/competition/detail/tabs"
import { CompetitionMobileSheet, CompetitionSidebar } from "@/components/competition/detail/competition-sidebar"
import {
  CompetitionDetailTab,
  CompetitionSchemesTab,
  CompetitionSummaryTab,
  CompetitionTimelineTab,
} from "@/components/competition/detail/competition-tabs-content"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition/detail/types"
import { getPublishedPrestigiousCompetitionProgram, getPublishedPrestigiousCompetitionSlugs } from "@/lib/prestigious-competition-db"
import { db } from "@/db"
import { prestigiousCompetition, savedPrestigiousCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string; year?: string }>
}

const tabContent: Record<CompetitionTab, (props: { program: CompetitionProgram; year: CompetitionYear }) => ReactNode> = {
  summary: ({ program, year }) => <CompetitionSummaryTab program={program} year={year} />,
  detail: ({ program, year }) => <CompetitionDetailTab program={program} year={year} />,
  schemes: ({ year }) => <CompetitionSchemesTab year={year} />,
  timeline: ({ year }) => <CompetitionTimelineTab year={year} />,
}

export async function generateStaticParams() {
  return getPublishedPrestigiousCompetitionSlugs()
}

export async function generateMetadata({ params }: Pick<PageProps, "params">): Promise<Metadata> {
  const { slug } = await params
  const program = await getPublishedPrestigiousCompetitionProgram(slug)

  if (!program) return {}

  return {
    title: program.name,
    description: program.description,
  }
}

export default async function Page({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const program = await getPublishedPrestigiousCompetitionProgram(slug)

  if (!program) notFound()

  const requestedYear = Number(query.year)
  const selectedYear = program.availableYears.includes(requestedYear) ? requestedYear : program.activeYear
  const year = program.years.find((item) => item.year === selectedYear)

  if (!year) notFound()

  const activeTab = isCompetitionTab(query.tab) ? query.tab : "summary"
  const session = await getSession()
  const saved = session
    ? await db
        .select({ id: savedPrestigiousCompetition.competitionId })
        .from(savedPrestigiousCompetition)
        .innerJoin(prestigiousCompetition, eq(savedPrestigiousCompetition.competitionId, prestigiousCompetition.id))
        .where(and(eq(savedPrestigiousCompetition.userId, session.user.id), eq(prestigiousCompetition.slug, slug)))
        .limit(1)
    : []

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div>
        <Button nativeButton={false} variant="outline" render={<Link href="/lomba-bergengsi" />}>
          <HugeiconsIcon icon={ArrowBigLeftDashIcon} className="size-4" />
          Kembali
        </Button>
      </div>
      <CompetitionDetailHeader
        program={program}
        year={year}
        years={program.availableYears}
        selectedYear={selectedYear}
        badges={program.badges}
        initialSaved={saved.length > 0}
        mobileSidebarAction={<CompetitionMobileSheet years={program.availableYears} selectedYear={selectedYear} year={year} />}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <main className="min-w-0 space-y-4">
          <CompetitionDetailTabs activeTab={activeTab} />
          {tabContent[activeTab]({ program, year })}
        </main>
        <CompetitionSidebar years={program.availableYears} selectedYear={selectedYear} year={year} />
      </div>
    </div>
  )
}
