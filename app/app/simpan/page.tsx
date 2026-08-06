import { desc, eq } from "drizzle-orm"
import { redirect } from "next/navigation"

import { db } from "@/db"
import { competition, prestigiousCompetition, savedCompetition, savedPrestigiousCompetition, savedTraining, training } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { rowToPrestigiousTableRow } from "@/lib/prestigious-competition-db"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { SimpanClient } from "./simpan-client"

export default async function Page() {
  const session = await getSession()
  if (!session) redirect("/login")

  const [competitions, prestigiousCompetitions, trainings] = await Promise.all([
    db
      .select({ item: competition })
      .from(savedCompetition)
      .innerJoin(competition, eq(savedCompetition.competitionId, competition.id))
      .where(eq(savedCompetition.userId, session.user.id))
      .orderBy(desc(savedCompetition.createdAt)),
    db
      .select({ item: prestigiousCompetition })
      .from(savedPrestigiousCompetition)
      .innerJoin(prestigiousCompetition, eq(savedPrestigiousCompetition.competitionId, prestigiousCompetition.id))
      .where(eq(savedPrestigiousCompetition.userId, session.user.id))
      .orderBy(desc(savedPrestigiousCompetition.createdAt)),
    db
      .select({ item: training })
      .from(savedTraining)
      .innerJoin(training, eq(savedTraining.trainingId, training.id))
      .where(eq(savedTraining.userId, session.user.id))
      .orderBy(desc(savedTraining.createdAt)),
  ])

  return (
    <SimpanClient
      initialPrestigiousCompetitions={prestigiousCompetitions.map(({ item }) => rowToPrestigiousTableRow(item))}
      initialTrainings={trainings.map(({ item }) => ({
        ...item,
        image: storageFileUrl(item.posterUrls?.[0]),
        posterUrls: storageFileUrls(item.posterUrls),
        registrationUrl: item.registrationUrl ?? undefined,
        organizerAddress: item.organizerAddress ?? undefined,
        organizerDescription: item.organizerDescription ?? undefined,
        organizerImage: storageFileUrl(item.logoUrl),
        logoUrl: storageFileUrl(item.logoUrl),
        organizerInstagram: item.organizerInstagram ?? undefined,
        organizerTiktok: item.organizerTiktok ?? undefined,
        organizerWebsite: item.organizerWebsite ?? undefined,
        organizerWhatsapp: item.organizerWhatsapp ?? undefined,
        registrationWaves: item.registrationWaves ?? undefined,
        views: `${item.views}x`,
      }))}
      initialCompetitions={competitions.map(({ item }) => ({
        ...item,
        guideUrl: item.guideUrl ?? undefined,
        image: storageFileUrl(item.posterUrls?.[0]),
        posterUrls: storageFileUrls(item.posterUrls),
        registrationUrl: item.registrationUrl ?? undefined,
        organizerAddress: item.organizerAddress ?? undefined,
        organizerDescription: item.organizerDescription ?? undefined,
        organizerImage: storageFileUrl(item.logoUrl),
        logoUrl: storageFileUrl(item.logoUrl),
        organizerInstagram: item.organizerInstagram ?? undefined,
        organizerTiktok: item.organizerTiktok ?? undefined,
        organizerWebsite: item.organizerWebsite ?? undefined,
        organizerWhatsapp: item.organizerWhatsapp ?? undefined,
        registrationWaves: item.registrationWaves ?? undefined,
        views: `${item.views}x`,
      }))}
    />
  )
}
