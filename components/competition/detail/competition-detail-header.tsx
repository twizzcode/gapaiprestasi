"use client"

import { Bookmark02Icon, SentIcon, StarIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Fragment, useState, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition/detail/types"
import { programStatusLabels } from "@/lib/competition/detail/status"
import { CompetitionYearSelector } from "./competition-detail-tabs"
import { formatDate, registrationMethodLabels } from "./competition-utils"

function websiteLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

type Props = {
  program: CompetitionProgram
  year: CompetitionYear
  years: number[]
  selectedYear: number
  mobileSidebarAction?: ReactNode
  badges?: string[]
}

export function CompetitionDetailHeader({
  program,
  year,
  years,
  selectedYear,
  mobileSidebarAction,
  badges,
}: Props) {
  const [isSaved, setIsSaved] = useState(false)
  const [isStarred, setIsStarred] = useState(false)

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col items-center gap-5 md:flex-row md:items-stretch md:justify-center">
          <div className={`relative flex aspect-[3/2] w-48 shrink-0 items-center justify-center p-3 text-3xl font-semibold md:w-[16.5rem] md:text-4xl ${program.logoUrl ? "" : "rounded-xl border bg-muted"}`}>
            {program.logoUrl ? <Image src={program.logoUrl} alt={`Logo ${program.name}`} fill sizes="(min-width: 768px) 16.5rem, 12rem" className="object-contain p-3" /> : (program.shortName?.slice(0, 3) ?? program.name.slice(0, 2))}
          </div>
          <div className="min-w-0 space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
              {program.name}
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
              {program.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {badges ? badges.filter(Boolean).map((badge, index) => <Badge key={`${badge}-${index}`} variant="secondary">{badge}</Badge>) : (
                <>
                  <Badge>{programStatusLabels[year.status]}</Badge>
                  <Badge variant="secondary">{program.level}</Badge>
                  <Badge variant="secondary">{registrationMethodLabels[year.registrationMethod]}</Badge>
                  {program.isVerified && <Badge variant="outline">Terverifikasi</Badge>}
                </>
              )}
            </div>
            {program.officialWebsite && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link className="inline-flex w-fit text-sm text-muted-foreground underline-offset-4 hover:font-medium hover:text-foreground hover:underline" href={program.officialWebsite} target="_blank" rel="noreferrer" aria-label="Buka website resmi di tab baru">
                  {websiteLabel(program.officialWebsite)}
                </Link>
                {year.campusInformations?.[0]?.updatedAt && (
                  <span className="text-sm text-muted-foreground">Last update: {formatDate(year.campusInformations[0].updatedAt)}</span>
                )}
              </div>
            )}
          </div>
        </div>
        <CompetitionYearSelector
          years={years}
          value={selectedYear}
          actions={
            <>
              <Fragment key="mobile-sidebar">{mobileSidebarAction}</Fragment>
              <button key="share" type="button" className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Bagikan program"><HugeiconsIcon icon={SentIcon} strokeWidth={2} className="size-4" /></button>
              <button key="save" type="button" onClick={() => setIsSaved(!isSaved)} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Simpan program" aria-pressed={isSaved}>
                <span className={isSaved ? "flex items-center justify-center rounded-md bg-primary/10 p-1.5" : "flex items-center justify-center"}>
                  <HugeiconsIcon icon={Bookmark02Icon} strokeWidth={2} className={isSaved ? "size-4 text-primary" : "size-4 text-muted-foreground"} />
                </span>
              </button>
              <button key="star" type="button" onClick={() => setIsStarred(!isStarred)} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Beri bintang program" aria-pressed={isStarred}>
                <span className={isStarred ? "flex items-center justify-center rounded-md bg-yellow-500/10 p-1.5" : "flex items-center justify-center"}>
                  <HugeiconsIcon icon={StarIcon} strokeWidth={2} className={isStarred ? "size-4 text-yellow-500" : "size-4 text-muted-foreground"} />
                </span>
              </button>
            </>
          }
        />
      </div>
    </section>
  )
}
