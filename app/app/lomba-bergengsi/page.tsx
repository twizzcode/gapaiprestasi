import { FavouriteIcon, SearchIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { getPrestigiousCompetitionRows, rowToCompetitionProgram } from "@/lib/prestigious-competition-db"

const perPage = 15
const sortOptions = [
  ["star", "Star"],
  ["status", "Status"],
] as const

function getStatusClassName(status: string) {
  if (status === "Dibuka") return "bg-emerald-500/10 text-emerald-600"
  if (status === "Tutup") return "bg-red-500/10 text-red-600"
  return "bg-yellow-500/10 text-yellow-600"
}

function getStatusRank(status: string) {
  if (status === "Dibuka") return 0
  if (status === "Extend") return 1
  return 2
}

function getPageHref(page: number, query: string, sort: string) {
  const params = new URLSearchParams()

  if (page > 1) params.set("page", String(page))
  if (query) params.set("q", query)
  if (sort !== "star") params.set("sort", sort)

  const search = params.toString()
  return search ? `/lomba-bergengsi?${search}` : "/lomba-bergengsi"
}

type PageProps = {
  searchParams: Promise<{ page?: string | string[]; q?: string | string[]; sort?: string | string[] }>
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams
  const pageParam = params.page
  const query = String(Array.isArray(params.q) ? params.q[0] : params.q ?? "").trim()
  const sort = (Array.isArray(params.sort) ? params.sort[0] : params.sort) === "status" ? "status" : "star"
  const requestedPage = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam)
  const normalizedQuery = query.toLowerCase()
  const prestigiousCompetitions = (await getPrestigiousCompetitionRows()).map((row) => {
    const program = rowToCompetitionProgram(row)
    const year = program.years.find((item) => item.year === program.activeYear) ?? program.years[0]

    return {
      ...row,
      category: program.category.join(", "),
      participant: year.eligibility.participantFormat,
      organizer: program.organizer.name,
      requirement: year.eligibility.summary,
      deadline: year.nearestDeadline?.date ?? row.deadline,
      status: year.status,
    }
  })
  const filteredPrograms = prestigiousCompetitions
    .filter((program) =>
      normalizedQuery
        ? [program.name, program.category, program.participant, program.organizer, program.requirement, program.deadline, program.status]
            .some((value) => value.toLowerCase().includes(normalizedQuery))
        : true
    )
    .sort((a, b) =>
      sort === "status"
        ? getStatusRank(a.status) - getStatusRank(b.status) || b.stars - a.stars
        : b.stars - a.stars
    )
  const totalPages = Math.max(1, Math.ceil(filteredPrograms.length / perPage))
  const page = Number.isInteger(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), totalPages)
    : 1
  const pagePrograms = filteredPrograms.slice((page - 1) * perPage, page * perPage)

  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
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
          <Input name="q" defaultValue={query} placeholder="Cari lomba bergengsi..." className="pl-8" />
          <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          {sort !== "star" && <input type="hidden" name="sort" value={sort} />}
        </form>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[sort]} variant="outline">
          {sortOptions.map(([value, label]) => (
            <ToggleGroupItem key={value} nativeButton={false} render={<Link href={getPageHref(1, query, value)} />} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="rounded-xl border bg-card">
        <Table className="table-fixed">
          <TableHeader>
              <TableRow>
                <TableHead className="w-[7.5rem] border-r text-center">Logo</TableHead>
                <TableHead className="w-44 border-r text-center">Nama Program</TableHead>
                <TableHead className="w-28 border-r text-center">Kategori</TableHead>
                <TableHead className="w-28 border-r text-center">Peserta</TableHead>
                <TableHead className="w-36 border-r text-center">Penyelenggara</TableHead>
                <TableHead className="border-r text-center">Informasi Tambahan</TableHead>
                <TableHead className="w-32 border-r text-center">Deadline</TableHead>
                <TableHead className="w-28 border-r text-center">Status</TableHead>
                <TableHead className="w-24 text-center">Star</TableHead>
              </TableRow>
          </TableHeader>
          <TableBody>
            {pagePrograms.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground">
                  Tidak ada lomba yang cocok.
                </TableCell>
              </TableRow>
            )}
            {pagePrograms.map((program) => {
              const href = `/lomba-bergengsi/${program.slug}`

              return (
                <TableRow key={program.name} className="align-top hover:bg-muted/50">
                  <TableCell className="border-r p-0">
                    <Link className="flex h-full justify-center px-3 py-3" href={href}>
                      <div className={`h-14 w-20 shrink-0 bg-contain bg-center bg-no-repeat ${program.logoUrl ? "" : "rounded-lg bg-muted"}`} style={program.logoUrl ? { backgroundImage: `url(${program.logoUrl})` } : undefined} />
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0 font-medium">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5 hover:underline hover:underline-offset-4" href={href}>
                      {program.name}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5" href={href}>
                      {program.category}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5" href={href}>
                      {program.participant}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5" href={href}>
                      {program.organizer}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5" href={href}>
                      {program.requirement}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5" href={href}>
                      {program.deadline}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3 text-center" href={href}>
                      <Badge className={getStatusClassName(program.status)} variant="secondary">
                        {program.status}
                      </Badge>
                    </Link>
                  </TableCell>
                  <TableCell className="p-0">
                    <Link className="flex h-full items-center justify-center gap-2 px-3 py-3 text-sm font-medium" href={href}>
                      <HugeiconsIcon icon={FavouriteIcon} strokeWidth={2} className="size-4 text-yellow-500" />
                      {program.stars}
                    </Link>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              aria-disabled={page === 1}
              className={page === 1 ? "pointer-events-none opacity-50" : undefined}
              href={getPageHref(Math.max(1, page - 1), query, sort)}
              text="Sebelumnya"
            />
          </PaginationItem>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <PaginationLink href={getPageHref(pageNumber, query, sort)} isActive={pageNumber === page}>
                {pageNumber}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              aria-disabled={page === totalPages}
              className={page === totalPages ? "pointer-events-none opacity-50" : undefined}
              href={getPageHref(Math.min(totalPages, page + 1), query, sort)}
              text="Selanjutnya"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
