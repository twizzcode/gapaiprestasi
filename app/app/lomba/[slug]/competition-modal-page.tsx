import { and, eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { db } from "@/db"
import { savedCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { getCompetitionBySlug } from "../competition-data"
import { CompetitionModal } from "./competition-modal"

export async function CompetitionModalPage({ slug }: { slug: string }) {
  const [competition, session] = await Promise.all([
    getCompetitionBySlug(slug),
    getSession(),
  ])

  if (!competition) notFound()

  const saved = session
    ? await db
        .select({ id: savedCompetition.competitionId })
        .from(savedCompetition)
        .where(and(eq(savedCompetition.userId, session.user.id), eq(savedCompetition.competitionId, competition.id)))
        .limit(1)
    : []

  return <CompetitionModal competition={competition} initialSaved={saved.length > 0} />
}
