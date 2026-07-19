import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition-detail/types"
import { programStatusLabels, registrationMethodLabels } from "./competition-utils"

function websiteLabel(url: string) {
  return new URL(url).hostname.replace(/^www\./, "")
}

type Props = {
  program: CompetitionProgram
  year: CompetitionYear
}

export function CompetitionDetailHeader({ program, year }: Props) {
  return (
    <section className="relative py-8 md:py-12">
      <div className="absolute top-4 right-0 flex gap-2">
        <Button size="icon" variant="outline" aria-label="Bagikan program">↗</Button>
        <Button size="icon" variant="outline" aria-label="Beri bintang program">★</Button>
        <Button size="icon" variant="outline" aria-label="Simpan program">S</Button>
      </div>
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 md:flex-row md:items-stretch md:justify-center">
        <div className="flex h-32 w-48 shrink-0 items-center justify-center rounded-xl border bg-muted text-3xl font-semibold md:h-44 md:w-[16.5rem] md:text-4xl">
          {program.shortName?.slice(0, 3) ?? program.name.slice(0, 2)}
        </div>
        <div className="min-w-0 space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
            {program.name} {year.year}
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
            {program.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge>{programStatusLabels[year.status]}</Badge>
            <Badge variant="secondary">{program.level}</Badge>
            <Badge variant="secondary">{registrationMethodLabels[year.registrationMethod]}</Badge>
            {program.isVerified && <Badge variant="outline">Terverifikasi</Badge>}
          </div>
          {program.officialWebsite && (
            <Link className="inline-flex w-fit text-sm text-muted-foreground underline-offset-4 hover:font-medium hover:text-foreground hover:underline" href={program.officialWebsite} target="_blank" rel="noreferrer" aria-label="Buka website resmi di tab baru">
              {websiteLabel(program.officialWebsite)}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
