import { notFound } from "next/navigation"

import { CompetitionDetailHeader } from "@/components/competition-detail/competition-detail-header"
import { CompetitionDetailTabs } from "@/components/competition-detail/competition-detail-tabs"
import { isCompetitionTab } from "@/lib/competition-detail/tabs"
import { CompetitionMobileSheet, CompetitionSidebar } from "@/components/competition-detail/competition-sidebar"
import {
  CompetitionDetailTab,
  CompetitionSchemesTab,
  CompetitionSummaryTab,
  CompetitionTimelineTab,
} from "@/components/competition-detail/competition-tabs-content"
import { getPrestigiousCompetitionProgram } from "@/lib/prestigious-competition-db"

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string; year?: string }>
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const program = await getPrestigiousCompetitionProgram(slug)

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
        mobileSidebarAction={
          <CompetitionMobileSheet
            years={program.availableYears}
            selectedYear={selectedYear}
            year={year}
          />
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <main className="min-w-0 space-y-4">
          <CompetitionDetailTabs activeTab={activeTab} />
          {activeTab === "summary" ? (
            <CompetitionSummaryTab program={program} year={year} />
          ) : activeTab === "detail" ? (
            <CompetitionDetailTab program={program} year={year} />
          ) : activeTab === "schemes" ? (
            <CompetitionSchemesTab year={year} />
          ) : activeTab === "timeline" ? (
            <CompetitionTimelineTab year={year} />
          ) : null}
        </main>
        <CompetitionSidebar years={program.availableYears} selectedYear={selectedYear} year={year} />
      </div>

    </div>
  )
}
