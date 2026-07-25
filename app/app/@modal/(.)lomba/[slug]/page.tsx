import { and, eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { db } from "@/db"
import { competition as competitionTable, savedCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { getCompetitionBySlug } from "../../../lomba/competition-data"
import { CompetitionModal } from "../../../lomba/[slug]/competition-modal"

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const competition = await getCompetitionBySlug(slug)

  if (!competition) notFound()

  const session = await getSession()
  const saved = session
    ? await db
        .select({ id: savedCompetition.competitionId })
        .from(savedCompetition)
        .innerJoin(competitionTable, eq(savedCompetition.competitionId, competitionTable.id))
        .where(and(eq(savedCompetition.userId, session.user.id), eq(competitionTable.slug, slug)))
        .limit(1)
    : []

  return <CompetitionModal competition={competition} initialSaved={saved.length > 0} />
}
