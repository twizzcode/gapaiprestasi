import { notFound } from "next/navigation"

import { getPrestigiousCompetitionProgram } from "@/lib/prestigious-competition-db"
import { isCompetitionTab } from "@/lib/competition-detail/tabs"
import { AdminPrestigiousEditClient } from "./edit-client"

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
  const activeTab = isCompetitionTab(query.tab) ? query.tab : "summary"

  return <AdminPrestigiousEditClient initialProgram={program} initialYear={selectedYear} activeTab={activeTab} />
}
