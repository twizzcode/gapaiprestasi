"use client"

import {
  FavouriteIcon,
  RadioButtonIcon,
  User03Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { CompetitionCard, CompetitionImage, CompetitionInfo, LikeButton, Organizer } from "@/components/competition-card"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const pageSize = 20

type Competition = {
  name: string
  slug: string
  type: string
  organizer: string
  image?: string
  organizerImage?: string
  description: string
  participant: string
  fee: string
  location: string
  deadline: string
  likes: number
  views: string
}

const participants = ["Mahasiswa", "SMA", "SMP", "SD"]
const fees = ["Gratis & Berbayar", "Gratis", "Berbayar"]
const locations = ["Online & Offline", "Online", "Offline"]

function DialogActions({ className }: { className?: string }) {
  return (
    <div className={`flex gap-2 ${className ?? ""}`}>
      <button className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" type="button">
        Daftar Sekarang
      </button>
      <LikeButton size="md" />
    </div>
  )
}

function CompetitionDialog({ competition }: { competition: Competition }) {
  return (
    <DialogContent className="max-h-[85vh] overflow-y-auto p-0 sm:max-w-[95vw] md:max-w-[900px] md:overflow-hidden" showCloseButton>
      <div className="flex flex-col gap-4 p-4 md:h-[calc(85vh-4.5rem)] md:flex-row">
        <Card className="w-full overflow-hidden border-0 shadow-none md:h-full md:w-3/5 md:border md:shadow">
          <div className="h-full overflow-y-auto md:p-4">
            <CompetitionImage image={competition.image} name={competition.name} />
          </div>
        </Card>

        <Card className="flex w-full flex-col overflow-hidden border-0 shadow-none md:h-full md:w-2/5 md:border md:shadow">
          <div className="flex-1 space-y-4 overflow-y-visible md:overflow-y-auto md:p-4">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold leading-tight">{competition.name}</h3>
              <div className="flex items-center justify-between gap-3">
                <Badge variant="secondary">{competition.type}</Badge>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <HugeiconsIcon icon={FavouriteIcon} className="size-4" />
                    {competition.likes}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <HugeiconsIcon icon={ViewIcon} className="size-4" />
                    {competition.views}
                  </span>
                </div>
              </div>
            </div>

            <Separator />
            <CompetitionInfo competition={competition} iconSize="size-4" />
            <Separator />
            <Organizer image={competition.organizerImage} organizer={competition.organizer} />
            <Separator />
            <p className="text-sm leading-6 text-muted-foreground">{competition.description}</p>
          </div>

          <DialogActions className="hidden border-t p-4 md:flex" />
        </Card>
      </div>

      <DialogFooter className="sticky bottom-0 mx-0 mb-0 flex-row gap-2 border-t bg-background p-4 md:hidden">
        <button className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" type="button">
          Daftar Sekarang
        </button>
        <LikeButton size="md" />
      </DialogFooter>
    </DialogContent>
  )
}

function DropdownFilter({
  label,
  options,
  value,
  onChange,
  className,
  icon,
  multiple = true,
}: {
  label: string
  options: string[]
  value: string[]
  onChange: (value: string[]) => void
  className?: string
  icon?: typeof RadioButtonIcon
  multiple?: boolean
}) {
  const text = value.length === 0 ? label : value.join(", ")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`inline-flex h-8 items-center justify-start gap-2 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted ${className ?? ""}`}>
        {icon && <HugeiconsIcon icon={icon} className="size-4 shrink-0" />}
        {value.length > 1 && <span className="shrink-0 text-muted-foreground">{value.length}</span>}
        <span className="truncate">{text}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              checked={value.includes(option)}
              closeOnClick={false}
              key={option}
              onCheckedChange={(checked) => {
                if (!multiple) {
                  onChange(checked ? [option] : [])
                  return
                }

                if (option === "Semua Kategori") {
                  onChange(checked ? [option] : [])
                  return
                }

                const nextValue = checked ? [...value.filter((item) => item !== "Semua Kategori"), option] : value.filter((item) => item !== option)
                onChange(nextValue.length === 0 ? ["Semua Kategori"] : nextValue)
              }}
            >
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function TabsFilter({
  options,
  value,
  onChange,
}: {
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <ToggleGroup
      multiple={false}
      onValueChange={(nextValue) => onChange(nextValue[0] ?? "")}
      size="sm"
      spacing={0}
      value={value ? [value] : []}
      variant="outline"
    >
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export default function Page() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const categories = ["Semua Kategori", ...Array.from(new Set(competitions.map((competition) => competition.type)))]
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Semua Kategori"])
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([participants[0]])
  const [selectedFee, setSelectedFee] = useState(fees[0])
  const [selectedLocation, setSelectedLocation] = useState(locations[0])

  useEffect(() => {
    fetch("/api/competitions")
      .then((response) => response.json())
      .then(setCompetitions)
      .catch(() => setCompetitions([]))
  }, [])

  useEffect(() => {
    const updateParticipant = (participant: string | null) => {
      if (participant && participants.includes(participant)) {
        setSelectedParticipants([participant])
        setPage(1)
      }
    }
    const handleSchoolLevelChange = (event: Event) => updateParticipant((event as CustomEvent<string>).detail)

    updateParticipant(localStorage.getItem("schoolLevel"))
    window.addEventListener("schoolLevelChange", handleSchoolLevelChange)

    return () => window.removeEventListener("schoolLevelChange", handleSchoolLevelChange)
  }, [])
  const normalizedSearch = search.toLowerCase().trim()
  const filteredCompetitions = competitions.filter((competition) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      [competition.name, competition.type, competition.organizer].some((value) =>
        value.toLowerCase().includes(normalizedSearch)
      )
    const matchesCategory =
      selectedCategories.includes("Semua Kategori") || selectedCategories.includes(competition.type)
    const matchesParticipant =
      selectedParticipants.length === 0 ||
      selectedParticipants.some((participant) => competition.participant.includes(participant))
    const feeType = competition.fee === "Rp 0" ? "Gratis" : "Berbayar"
    const matchesFee = selectedFee === "Gratis & Berbayar" || selectedFee === feeType
    const matchesLocation =
      selectedLocation === locations[0] || selectedLocation === competition.location

    return matchesSearch && matchesCategory && matchesParticipant && matchesFee && matchesLocation
  })
  const totalPages = Math.max(1, Math.ceil(filteredCompetitions.length / pageSize))
  const pageCompetitions = filteredCompetitions.slice((page - 1) * pageSize, page * pageSize)
  const updateFilter = (callback: () => void) => {
    callback()
    setPage(1)
  }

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

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto]">
          <Input
            className="col-span-2 md:col-span-1"
            placeholder="Cari lomba..."
            value={search}
            onChange={(event) => updateFilter(() => setSearch(event.target.value))}
          />
          <DropdownFilter
            className="w-full md:w-40"
            icon={RadioButtonIcon}
            label="Kategori"
            options={categories}
            value={selectedCategories}
            onChange={(value) => updateFilter(() => setSelectedCategories(value))}
          />
          <DropdownFilter
            className="w-full md:w-40"
            icon={User03Icon}
            label="Peserta"
            multiple={false}
            options={participants}
            value={selectedParticipants}
            onChange={(value) => updateFilter(() => setSelectedParticipants(value))}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TabsFilter
            options={fees}
            value={selectedFee}
            onChange={(value) => updateFilter(() => setSelectedFee(value || fees[0]))}
          />
          <TabsFilter
            options={locations}
            value={selectedLocation}
            onChange={(value) => updateFilter(() => setSelectedLocation(value || locations[0]))}
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {pageCompetitions.map((competition) => (
          <CompetitionCard competition={competition} dialog={<CompetitionDialog competition={competition} />} key={competition.slug} />
        ))}
      </div>

      {pageCompetitions.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">Tidak ada lomba yang cocok.</p>
      )}

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              aria-disabled={page === 1}
              className={page === 1 ? "pointer-events-none opacity-50" : undefined}
              href="#"
              onClick={(event) => {
                event.preventDefault()
                setPage((currentPage) => Math.max(1, currentPage - 1))
              }}
              text="Sebelumnya"
            />
          </PaginationItem>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <PaginationLink
                href="#"
                isActive={pageNumber === page}
                onClick={(event) => {
                  event.preventDefault()
                  setPage(pageNumber)
                }}
              >
                {pageNumber}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              aria-disabled={page === totalPages}
              className={page === totalPages ? "pointer-events-none opacity-50" : undefined}
              href="#"
              onClick={(event) => {
                event.preventDefault()
                setPage((currentPage) => Math.min(totalPages, currentPage + 1))
              }}
              text="Selanjutnya"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
