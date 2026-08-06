import { eq } from "drizzle-orm"

import { db } from "@/db"
import { competition } from "@/db/schema"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"

export async function getCompetitionBySlug(slug: string) {
  const [item] = await db
    .select()
    .from(competition)
    .where(eq(competition.slug, slug))
    .limit(1)

  if (!item) return null

  return {
    ...item,
    guideUrl: item.guideUrl ?? undefined,
    image: storageFileUrl(item.posterUrls?.[0]),
    posterUrls: storageFileUrls(item.posterUrls),
    registrationUrl: item.registrationUrl ?? undefined,
    instagramUrl: item.organizerInstagram ?? undefined,
    organizerAddress: item.organizerAddress ?? undefined,
    organizerDescription: item.organizerDescription ?? undefined,
    organizerImage: storageFileUrl(item.logoUrl),
    logoUrl: storageFileUrl(item.logoUrl),
    organizerInstagram: item.organizerInstagram ?? undefined,
    organizerTiktok: item.organizerTiktok ?? undefined,
    organizerWebsite: item.organizerWebsite ?? undefined,
    organizerWhatsapp: item.organizerWhatsapp ?? undefined,
    registrationWaves: item.registrationWaves ?? undefined,
    tiktokUrl: item.organizerTiktok ?? undefined,
    websiteUrl: item.organizerWebsite ?? undefined,
    views: `${item.views}x`,
  }
}
