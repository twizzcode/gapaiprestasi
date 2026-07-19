"use client"

import { useCallback } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { competitionTabs, type CompetitionTab } from "@/lib/competition-detail/tabs"
import { cn } from "@/lib/utils"

export function CompetitionDetailTabs({ activeTab }: { activeTab: CompetitionTab }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const hrefFor = useCallback(
    (tab: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("tab", tab)
      return `${pathname}?${params.toString()}`
    },
    [pathname, searchParams]
  )

  return (
    <nav aria-label="Tab detail lomba" className="overflow-x-auto border-b py-1">
      <div className="flex min-w-max gap-1">
        {competitionTabs.map(([id, label]) => (
          <Link
            key={id}
            href={hrefFor(id)}
            aria-current={activeTab === id ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
              activeTab === id && "bg-secondary text-secondary-foreground"
            )}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}

export function CompetitionYearSelector({ years, value }: { years: number[]; value: number }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const hrefFor = useCallback(
    (year: number) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("year", String(year))
      return `${pathname}?${params.toString()}`
    },
    [pathname, searchParams]
  )

  return (
    <nav aria-label="Tahun penyelenggaraan" className="overflow-x-auto rounded-lg bg-sidebar p-1">
      <div className="flex min-w-max gap-1">
        {[...years].reverse().map((year) => (
          <Link
            key={year}
            href={hrefFor(year)}
            aria-current={value === year ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
              value === year && "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            {year}
          </Link>
        ))}
      </div>
    </nav>
  )
}

export function TimelineTabButton() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const params = new URLSearchParams(searchParams.toString())
  params.set("tab", "timeline")

  return (
    <Button nativeButton={false} variant="outline" render={<Link href={`${pathname}?${params.toString()}`} />}>
      Lihat Timeline
    </Button>
  )
}
