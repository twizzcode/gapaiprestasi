import { and, desc, eq, inArray } from "drizzle-orm"

import { db } from "@/db"
import { likedTraining, savedTraining, training } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { PelatihanClient } from "./pelatihan-client"

export default async function Page() {
  const [trainings, session] = await Promise.all([
    db.select().from(training).where(eq(training.reviewStatus, "approved")).orderBy(desc(training.createdAt)),
    getSession(),
  ])
  const [saved, liked] = session && trainings.length > 0
    ? await Promise.all([
        db.select({ slug: training.slug }).from(savedTraining).innerJoin(training, eq(savedTraining.trainingId, training.id)).where(and(eq(savedTraining.userId, session.user.id), inArray(savedTraining.trainingId, trainings.map((item) => item.id)))),
        db.select({ slug: training.slug }).from(likedTraining).innerJoin(training, eq(likedTraining.trainingId, training.id)).where(and(eq(likedTraining.userId, session.user.id), inArray(likedTraining.trainingId, trainings.map((item) => item.id)))),
      ])
    : [[], []]

  return <PelatihanClient initialLikedSlugs={liked.map((item) => item.slug)} initialSavedSlugs={saved.map((item) => item.slug)} initialTrainings={trainings.map((item) => ({
    ...item,
    image: storageFileUrl(item.posterUrls?.[0]),
    organizerImage: storageFileUrl(item.logoUrl),
    logoUrl: storageFileUrl(item.logoUrl),
    posterUrls: storageFileUrls(item.posterUrls),
    registrationUrl: item.registrationUrl ?? undefined,
    organizerAddress: item.organizerAddress ?? undefined,
    organizerDescription: item.organizerDescription ?? undefined,
    organizerInstagram: item.organizerInstagram ?? undefined,
    organizerTiktok: item.organizerTiktok ?? undefined,
    organizerWebsite: item.organizerWebsite ?? undefined,
    organizerWhatsapp: item.organizerWhatsapp ?? undefined,
    registrationWaves: item.registrationWaves ?? undefined,
    views: `${item.views}x`,
  }))} />
}
