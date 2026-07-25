import { desc, eq } from "drizzle-orm"
import { redirect } from "next/navigation"

import { db } from "@/db"
import { competition, savedCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { SimpanClient } from "./simpan-client"

export default async function Page() {
  const session = await getSession()
  if (!session) redirect("/login")

  const competitions = await db
    .select({ item: competition })
    .from(savedCompetition)
    .innerJoin(competition, eq(savedCompetition.competitionId, competition.id))
    .where(eq(savedCompetition.userId, session.user.id))
    .orderBy(desc(savedCompetition.createdAt))

  return (
    <SimpanClient
      initialCompetitions={competitions.map(({ item }) => {
        const payload = item.payload as Record<string, unknown> | null

        return {
          ...item,
          guideUrl: item.guideUrl ?? (typeof payload?.guideLink === "string" ? payload.guideLink : undefined),
          image: item.posterUrl ?? undefined,
          registrationUrl: item.registrationUrl ?? undefined,
          organizerAddress: item.organizerAddress ?? undefined,
          organizerDescription: item.organizerDescription ?? undefined,
          organizerImage: item.logoUrl ?? undefined,
          organizerInstagram: item.organizerInstagram ?? undefined,
          organizerTiktok: item.organizerTiktok ?? undefined,
          organizerWebsite: item.organizerWebsite ?? undefined,
          organizerWhatsapp: item.organizerWhatsapp ?? undefined,
          registrationWaves: item.registrationWaves ?? undefined,
          views: `${item.views}x`,
        }
      })}
    />
  )
}
