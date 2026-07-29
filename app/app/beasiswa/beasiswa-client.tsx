"use client"

import { SearchIcon, StarIcon, UniversityIcon, User03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useMemo, useState } from "react"

import { ScholarshipTable } from "@/components/scholarship/admin/table"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { institutionLabel, type Scholarship } from "@/data/scholarships"
import { universityOptions } from "@/data/universities"
import { pageNumbers } from "@/lib/competition/utils"

const pageSize = 20
const levelOptions = ["SD", "SMP", "SMA", "Diploma", "Sarjana", "Magister", "Doctor", "Profesi"]
const typeOptions = ["Semua", "Full", "Sebagian", "Mentoring"]

type DropdownFilterProps = {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  icon?: typeof User03Icon
  searchable?: boolean
}

function DropdownFilter({ label, options, value, onChange, icon, searchable }: DropdownFilterProps) {
  const [search, setSearch] = useState("")
  const normalizedSearch = search.toLowerCase().trim()
  const filteredOptions = searchable && normalizedSearch.length < 2 ? [] : options.filter((option) => option.toLowerCase().includes(normalizedSearch)).slice(0, searchable ? 20 : options.length)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-8 w-full items-center justify-start gap-2 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted md:w-44">
        {icon && <HugeiconsIcon icon={icon} className="size-4 shrink-0" />}
        <span className="truncate">{value || label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          {searchable && <div className="p-2"><Input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.stopPropagation()} placeholder={`Cari ${label.toLowerCase()}...`} /></div>}
          <DropdownMenuCheckboxItem checked={!value} onCheckedChange={() => onChange("")}>Semua</DropdownMenuCheckboxItem>
          {searchable && normalizedSearch.length >= 2 && filteredOptions.length === 0 && <div className="px-3 py-2 text-sm text-muted-foreground">Tidak ada hasil.</div>}
          {filteredOptions.map((option) => (
            <DropdownMenuCheckboxItem key={option} checked={value === option} onCheckedChange={() => onChange(option)}>
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function StarButton({ scholarship }: { scholarship: Scholarship }) {
  const [starredSlugs, setStarredSlugs] = useState<Set<string>>(new Set())
  const starred = starredSlugs.has(scholarship.slug)

  useEffect(() => {
    queueMicrotask(() => setStarredSlugs(new Set(JSON.parse(localStorage.getItem("starredScholarships") ?? "[]") as string[])))
  }, [])

  function toggleStar() {
    const nextStarredSlugs = new Set(starredSlugs)

    if (starred) nextStarredSlugs.delete(scholarship.slug)
    else nextStarredSlugs.add(scholarship.slug)

    setStarredSlugs(nextStarredSlugs)
    localStorage.setItem("starredScholarships", JSON.stringify([...nextStarredSlugs]))

    fetch(`/api/scholarships/${scholarship.slug}/stars`, { method: starred ? "DELETE" : "POST" })
      .then((response) => {
        if (!response.ok) throw new Error()
      })
      .catch(() => {
        setStarredSlugs(starredSlugs)
        localStorage.setItem("starredScholarships", JSON.stringify([...starredSlugs]))
      })
  }

  return (
    <button className="flex h-full w-full items-center justify-center gap-2 px-3 py-3 text-sm font-medium" onClick={toggleStar} type="button" aria-pressed={starred}>
      <HugeiconsIcon icon={StarIcon} strokeWidth={2} className={`size-4 text-yellow-500 ${starred ? "fill-current" : ""}`} />
      {scholarship.stars + (starred ? 1 : 0)}
    </button>
  )
}

export function BeasiswaClient({ initialScholarships }: { initialScholarships: Scholarship[] }) {
  const [query, setQuery] = useState("")
  const [level, setLevel] = useState("")
  const [type, setType] = useState("")
  const [university, setUniversity] = useState("")
  const [sort, setSort] = useState("star")
  const [page, setPage] = useState(1)

  useEffect(() => {
    const updateLevel = (value: string | null) => {
      if (value === "Mahasiswa") setLevel("Sarjana")
      else if (value && ["SD", "SMP", "SMA"].includes(value)) setLevel(value)
    }
    const handleSchoolLevelChange = (event: Event) => updateLevel((event as CustomEvent<string>).detail)

    updateLevel(localStorage.getItem("schoolLevel"))
    window.addEventListener("schoolLevelChange", handleSchoolLevelChange)

    return () => window.removeEventListener("schoolLevelChange", handleSchoolLevelChange)
  }, [])

  const filteredScholarships = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim()

    return initialScholarships.filter((scholarship) => {
      const matchesQuery = !normalizedQuery || [scholarship.title, scholarship.organizer, institutionLabel(scholarship.universities)].some((value) => value.toLowerCase().includes(normalizedQuery))
      const matchesLevel = !level || scholarship.levels.includes(level)
      const matchesType = !type || type === "Semua" || scholarship.type === type
      const matchesUniversity = !university || scholarship.universities.length === 0 || scholarship.universities.includes(university)

      return matchesQuery && matchesLevel && matchesType && matchesUniversity
    }).sort((left, right) => sort === "status" ? left.status.localeCompare(right.status) : right.stars - left.stars)
  }, [initialScholarships, level, query, sort, type, university])
  const totalPages = Math.max(1, Math.ceil(filteredScholarships.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visiblePages = pageNumbers(currentPage, totalPages)
  const pageScholarships = filteredScholarships.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const updateFilter = (callback: () => void) => {
    callback()
    setPage(1)
  }

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-8 md:gap-8 md:py-12">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">Beasiswa Gapai Prestasi</span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">Dapatkan Beasiswamu</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">Temukan beasiswa berdasarkan jenjang, tipe bantuan, dan universitas.</p>
      </section>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <div className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Input value={query} onChange={(event) => updateFilter(() => setQuery(event.target.value))} placeholder="Cari beasiswa..." className="pl-8" />
            <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <DropdownFilter label="Jenjang" options={levelOptions} value={level} onChange={(value) => updateFilter(() => setLevel(value))} icon={User03Icon} />
          <DropdownFilter label="Universitas" options={universityOptions} value={university} onChange={(value) => updateFilter(() => setUniversity(value))} icon={UniversityIcon} searchable />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup multiple={false} onValueChange={(value) => updateFilter(() => setType(value[0] ?? ""))} size="sm" spacing={0} value={type ? [type] : []} variant="outline">
            {typeOptions.map((option) => <ToggleGroupItem key={option} value={option}>{option}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-end">
          <ToggleGroup multiple={false} onValueChange={(value) => setSort(value[0] ?? "star")} size="sm" spacing={0} value={[sort]} variant="outline">
            <ToggleGroupItem value="star">Star</ToggleGroupItem>
            <ToggleGroupItem value="status">Status</ToggleGroupItem>
          </ToggleGroup>
        </div>

        <ScholarshipTable basePath="/beasiswa" emptyText="Tidak ada beasiswa yang cocok." scholarships={pageScholarships} renderStars={(scholarship) => <StarButton scholarship={scholarship} />} />
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem><PaginationPrevious aria-disabled={currentPage === 1} className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined} href="#" onClick={(event) => { event.preventDefault(); setPage((page) => Math.max(1, page - 1)) }} text="Sebelumnya" /></PaginationItem>
          {visiblePages.map((pageNumber) => <PaginationItem key={pageNumber}><PaginationLink href="#" isActive={pageNumber === currentPage} onClick={(event) => { event.preventDefault(); setPage(pageNumber) }}>{pageNumber}</PaginationLink></PaginationItem>)}
          <PaginationItem><PaginationNext aria-disabled={currentPage === totalPages} className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined} href="#" onClick={(event) => { event.preventDefault(); setPage((page) => Math.min(totalPages, page + 1)) }} text="Berikutnya" /></PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
