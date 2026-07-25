"use client"

import { useCallback, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { competitionTabs, type CompetitionTab } from "@/lib/competition/detail/tabs"
import { cn } from "@/lib/utils"

export function CompetitionDetailTabs({ activeTab }: { activeTab: CompetitionTab }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const hrefFor = useCallback(
    (tab: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (tab === "summary") params.delete("tab")
      else params.set("tab", tab)
      const search = params.toString()

      return search ? `${pathname}?${search}` : pathname
    },
    [pathname, searchParams]
  )

  return (
    <nav aria-label="Tab detail lomba" className="overflow-x-auto rounded-xl border bg-card p-1">
      <div className="flex min-w-max gap-1">
        {competitionTabs.map(([id, label]) => (
          <Link
            key={id}
            href={hrefFor(id)}
            scroll={false}
            aria-current={activeTab === id ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-center text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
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

export function CompetitionYearSelector({
  years,
  value,
  actions,
}: {
  years: number[]
  value: number
  actions?: ReactNode
}) {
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
    <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
      <nav aria-label="Tahun penyelenggaraan" className="min-w-0 flex-1 overflow-x-auto rounded-xl border bg-card p-1">
        <div className="flex min-w-max gap-1">
          {[...years].sort((a, b) => a - b).map((year) => (
            <Link
              key={year}
              href={hrefFor(year)}
              scroll={false}
              aria-current={value === year ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-center text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                value === year && "bg-secondary text-secondary-foreground"
              )}
            >
              {year}
            </Link>
          ))}
        </div>
      </nav>
      {actions && <div className="grid w-full grid-cols-[minmax(0,1fr)_repeat(3,2.5rem)] gap-2 sm:flex sm:w-auto sm:shrink-0">{actions}</div>}
    </div>
  )
}

export function TimelineTabButton() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const params = new URLSearchParams(searchParams.toString())
  params.set("tab", "timeline")

  return (
    <Button nativeButton={false} variant="outline" render={<Link href={`${pathname}?${params.toString()}`} scroll={false} />}>
      Lihat Timeline
    </Button>
  )
}
