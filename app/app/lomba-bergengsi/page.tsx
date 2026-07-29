import { SearchIcon, User03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { PrestigiousPagination } from "@/components/competition/prestigious/pagination"
import { PrestigiousCompetitionTable } from "@/components/competition/prestigious/table"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { getPublishedPrestigiousCompetitionPage, rowToPrestigiousTableRow } from "@/lib/prestigious-competition-db"
import { PrestigiousParticipantSync } from "./participant-sync"

const perPage = 15
const sortOptions = [
  ["star", "Star"],
  ["status", "Status"],
] as const
const participantOptions = ["Mahasiswa", "Umum", "SD", "SMP", "SMA"] as const

export const metadata: Metadata = {
  title: "Lomba Bergengsi",
  description: "Temukan informasi lomba bergengsi tingkat nasional dan internasional.",
}

function getPageHref(page: number, query: string, sort: string, participant: string) {
  const params = new URLSearchParams()

  if (page > 1) params.set("page", String(page))
  if (query) params.set("q", query)
  if (sort !== "star") params.set("sort", sort)
  if (participant) params.set("participant", participant)

  const search = params.toString()
  return search ? `/lomba-bergengsi?${search}` : "/lomba-bergengsi"
}

type PageProps = {
  searchParams: Promise<{ page?: string | string[]; q?: string | string[]; sort?: string | string[]; participant?: string | string[] }>
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams
  const pageParam = params.page
  const query = String(Array.isArray(params.q) ? params.q[0] : params.q ?? "").trim()
  const sort = (Array.isArray(params.sort) ? params.sort[0] : params.sort) === "status" ? "status" : "star"
  const participantParam = String(Array.isArray(params.participant) ? params.participant[0] : params.participant ?? "")
  const participant = participantOptions.some((option) => option === participantParam) ? participantParam : ""
  const requestedPage = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam)
  const page = Number.isInteger(requestedPage) ? Math.max(requestedPage, 1) : 1
  const { rows: dbRows, total, page: currentPage } = await getPublishedPrestigiousCompetitionPage({ page, pageSize: perPage, query, sort, participant })
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  if (page !== currentPage) redirect(getPageHref(currentPage, query, sort, participant))
  const pageRows = dbRows.map(rowToPrestigiousTableRow)

  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <PrestigiousParticipantSync />
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Lomba Bergengsi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Raih Prestasi Lewat Lomba Bergengsi
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan informasi lomba bergengsi tingkat nasional dan internasional.
        </p>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 md:flex-row">
        <form className="relative flex-1" action="/lomba-bergengsi">
          <Input name="q" defaultValue={query} placeholder="Cari lomba bergengsi..." className="pl-8" aria-label="Cari lomba bergengsi" />
          <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          {sort !== "star" && <input type="hidden" name="sort" value={sort} />}
          {participant && <input type="hidden" name="participant" value={participant} />}
        </form>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-8 items-center justify-start gap-2 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted">
            <HugeiconsIcon icon={User03Icon} className="size-4 shrink-0" />
            <span className="truncate">{participant || "Peserta"}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Peserta</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={!participant} render={<Link href={getPageHref(1, query, sort, "")} />}>Semua</DropdownMenuCheckboxItem>
              {participantOptions.map((option) => (
                <DropdownMenuCheckboxItem key={option} checked={participant === option} render={<Link href={getPageHref(1, query, sort, option)} />}>
                  {option}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-end">
          <ToggleGroup multiple={false} size="sm" spacing={0} value={[sort]} variant="outline">
            {sortOptions.map(([value, label]) => (
              <ToggleGroupItem key={value} nativeButton={false} render={<Link href={getPageHref(1, query, value, participant)} />} value={value}>
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <PrestigiousCompetitionTable rows={pageRows} emptyText="Tidak ada lomba yang cocok." linked interactiveStars />
      </div>

      <PrestigiousPagination page={currentPage} totalPages={totalPages} href={(pageNumber) => getPageHref(pageNumber, query, sort, participant)} />
    </div>
  )
}
