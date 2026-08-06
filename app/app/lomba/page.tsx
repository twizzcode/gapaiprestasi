import { Suspense } from "react"
import { and, desc, eq, inArray } from "drizzle-orm"

import { db } from "@/db"
import { competition, likedCompetition, savedCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { Skeleton } from "@/components/ui/skeleton"
import { LombaClient } from "./lomba-client"

function LombaLoading() {
  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto]">
          <Skeleton className="col-span-2 h-8 md:col-span-1" />
          <Skeleton className="h-8 md:w-40" />
          <Skeleton className="h-8 md:w-40" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-8 w-56" />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border bg-card">
            <Skeleton className="aspect-[4/5] rounded-none" />
            <div className="space-y-3 p-4">
              <Skeleton className="h-4" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-8" />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

async function LombaPage() {
  const [competitions, session] = await Promise.all([
    db
      .select()
      .from(competition)
      .where(eq(competition.reviewStatus, "approved"))
      .orderBy(desc(competition.createdAt)),
    getSession(),
  ])
  const [saved, liked] = session && competitions.length > 0
    ? await Promise.all([
        db
          .select({ slug: competition.slug })
          .from(savedCompetition)
          .innerJoin(competition, eq(savedCompetition.competitionId, competition.id))
          .where(and(eq(savedCompetition.userId, session.user.id), inArray(savedCompetition.competitionId, competitions.map((item) => item.id)))),
        db
          .select({ slug: competition.slug })
          .from(likedCompetition)
          .innerJoin(competition, eq(likedCompetition.competitionId, competition.id))
          .where(and(eq(likedCompetition.userId, session.user.id), inArray(likedCompetition.competitionId, competitions.map((item) => item.id)))),
      ])
    : [[], []]

  return (
    <LombaClient
      initialLikedSlugs={liked.map((item) => item.slug)}
      initialSavedSlugs={saved.map((item) => item.slug)}
      initialCompetitions={competitions.map((item) => ({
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
      }))}
    />
  )
}

export default function Page() {
  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Lomba & Kompetisi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Raih Prestasi Lewat Lomba Bergengsi
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan informasi lomba dan kompetisi di berbagai bidang untuk mengasah kemampuanmu.
        </p>
      </section>

      <Suspense fallback={<LombaLoading />}>
        <LombaPage />
      </Suspense>
    </div>
  )
}
