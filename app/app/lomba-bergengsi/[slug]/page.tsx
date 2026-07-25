import type { ReactNode } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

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

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <CompetitionDetailHeader
        program={program}
        year={year}
        years={program.availableYears}
        selectedYear={selectedYear}
        badges={program.badges}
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
