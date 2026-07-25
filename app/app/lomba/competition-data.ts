import { eq } from "drizzle-orm"

import { db } from "@/db"
import { competition } from "@/db/schema"

export async function getCompetitionBySlug(slug: string) {
  const [item] = await db
    .select()
    .from(competition)
    .where(eq(competition.slug, slug))
    .limit(1)

  if (!item) return null

  const payload = item.payload as Record<string, unknown> | null

  return {
    ...item,
    guideUrl: item.guideUrl ?? (typeof payload?.guideLink === "string" ? payload.guideLink : undefined),
    image: item.posterUrl ?? undefined,
    registrationUrl: item.registrationUrl ?? undefined,
    instagramUrl: item.organizerInstagram ?? (typeof payload?.organizerInstagram === "string" ? payload.organizerInstagram : undefined),
    organizerAddress: item.organizerAddress ?? undefined,
    organizerDescription: item.organizerDescription ?? undefined,
    organizerImage: item.logoUrl ?? undefined,
    organizerInstagram: item.organizerInstagram ?? undefined,
    organizerTiktok: item.organizerTiktok ?? undefined,
    organizerWebsite: item.organizerWebsite ?? undefined,
    organizerWhatsapp: item.organizerWhatsapp ?? undefined,
    registrationWaves: item.registrationWaves ?? undefined,
    tiktokUrl: item.organizerTiktok ?? (typeof payload?.organizerTiktok === "string" ? payload.organizerTiktok : undefined),
    websiteUrl: item.organizerWebsite ?? (typeof payload?.organizerWebsite === "string" ? payload.organizerWebsite : undefined),
    views: `${item.views}x`,
  }
}
