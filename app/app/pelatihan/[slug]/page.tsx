import { and, eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { db } from "@/db"
import { likedTraining, savedTraining, training } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { getTrainingBySlug } from "../training-data"
import { TrainingModal } from "./training-modal"

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [item] = await db.select().from(training).where(and(eq(training.slug, slug), eq(training.reviewStatus, "approved"))).limit(1)
  const fallbackTraining = getTrainingBySlug(slug)
  const trainingItem = item ? {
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
  } : fallbackTraining

  if (!trainingItem) notFound()

  const session = await getSession()
  const [[saved], [liked]] = session && item
    ? await Promise.all([
        db.select({ trainingId: savedTraining.trainingId }).from(savedTraining).where(and(eq(savedTraining.userId, session.user.id), eq(savedTraining.trainingId, item.id))).limit(1),
        db.select({ trainingId: likedTraining.trainingId }).from(likedTraining).where(and(eq(likedTraining.userId, session.user.id), eq(likedTraining.trainingId, item.id))).limit(1),
      ])
    : [[], []]

  return <TrainingModal initialLiked={Boolean(liked)} initialSaved={Boolean(saved)} training={trainingItem} />
}
