"use client"

import { RadioButtonIcon, User03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useCallback, useMemo, useRef, useState } from "react"

import { TrainingCard } from "@/components/training/card"
import { TrainingReviewDialog } from "@/components/training/review-dialog"
import { Input } from "@/components/ui/input"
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { pageNumbers } from "@/lib/competition/utils"
import { trainings } from "./training-data"

type TrainingListItem = {
  name: string
  slug: string
  type: string
  format: string
  organizer: string
  image?: string
  posterUrls?: string[]
  organizerImage?: string
  logoUrl?: string
  description: string
  participant: string
  fee: string
  location: string
  deadline: string
  registrationUrl?: string
  organizerAddress?: string
  organizerDescription?: string
  organizerInstagram?: string
  organizerTiktok?: string
  organizerWebsite?: string
  organizerWhatsapp?: string
  registrationWaves?: Array<{ start: string; end: string; fees: Record<string, string> }>
  likes: number
  views: string
}

const pageSize = 20

const participants = ["Mahasiswa", "SMA", "SMP", "SD"]
const formats = ["Semua Format", "Bootcamp", "Workshop", "Seminar", "Webinar", "Training", "Kelas", "Mentoring", "Sertifikasi", "Konferensi", "Bimbingan Teknis"]
const fees = ["Gratis & Berbayar", "Gratis", "Berbayar"]
const locations = ["Online & Offline", "Online", "Offline"]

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
      <DropdownMenuTrigger
        className={`inline-flex h-8 items-center justify-start gap-2 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted ${className ?? ""}`}
      >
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

                const nextValue = checked
                  ? [...value.filter((item) => item !== "Semua Kategori"), option]
                  : value.filter((item) => item !== option)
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

export function PelatihanClient({ initialLikedSlugs = [], initialSavedSlugs = [], initialTrainings = trainings }: { initialLikedSlugs?: string[]; initialSavedSlugs?: string[]; initialTrainings?: TrainingListItem[] }) {
  const [trainingItems, setTrainingItems] = useState(initialTrainings)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Semua Kategori"])
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([participants[0]])
  const [selectedFormat, setSelectedFormat] = useState(formats[0])
  const [selectedFee, setSelectedFee] = useState(fees[0])
  const [selectedLocation, setSelectedLocation] = useState(locations[0])
  const [likedSlugs, setLikedSlugs] = useState(() => new Set(initialLikedSlugs))
  const [savedSlugs, setSavedSlugs] = useState(() => new Set(initialSavedSlugs))
  const viewedSlugs = useRef(new Set<string>())

  const categories = useMemo(() => ["Semua Kategori", ...Array.from(new Set(trainingItems.map((training) => training.type)))], [trainingItems])
  const normalizedSearch = search.toLowerCase().trim()
  const filteredTrainings = useMemo(() => trainingItems.filter((training) => {
    const matchesSearch = normalizedSearch.length === 0 || [training.name, training.type, training.organizer].some((value) => value.toLowerCase().includes(normalizedSearch))
    const matchesCategory = selectedCategories.includes("Semua Kategori") || selectedCategories.includes(training.type)
    const matchesParticipant = selectedParticipants.length === 0 || selectedParticipants.some((participant) => training.participant.includes(participant))
    const matchesFormat = selectedFormat === formats[0] || selectedFormat === training.format
    const feeType = training.fee === "Gratis" ? "Gratis" : "Berbayar"
    const matchesFee = selectedFee === "Gratis & Berbayar" || selectedFee === feeType
    const matchesLocation = selectedLocation === locations[0] || selectedLocation === training.location

    return matchesSearch && matchesCategory && matchesParticipant && matchesFormat && matchesFee && matchesLocation
  }), [trainingItems, normalizedSearch, selectedCategories, selectedFee, selectedFormat, selectedLocation, selectedParticipants])
  const totalPages = Math.max(1, Math.ceil(filteredTrainings.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageTrainings = useMemo(() => filteredTrainings.slice((currentPage - 1) * pageSize, currentPage * pageSize), [filteredTrainings, currentPage])
  const visiblePages = useMemo(() => pageNumbers(currentPage, totalPages), [currentPage, totalPages])
  const updateFilter = (callback: () => void) => {
    callback()
    setPage(1)
  }

  const trackLike = useCallback((slug: string) => {
    const liked = likedSlugs.has(slug)
    const nextLikedSlugs = new Set(likedSlugs)

    if (liked) nextLikedSlugs.delete(slug)
    else nextLikedSlugs.add(slug)

    setLikedSlugs(nextLikedSlugs)

    fetch(`/api/trainings/${slug}/likes`, { method: liked ? "DELETE" : "POST" })
      .then((response) => {
        if (response.status === 401) {
          window.location.href = `/login?callbackURL=${encodeURIComponent(window.location.href)}`
          return
        }
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((data) => {
        if (!data || typeof data.likes !== "number") return
        setTrainingItems((current) => current.map((training) => training.slug === slug ? { ...training, likes: data.likes } : training))
      })
      .catch(() => setLikedSlugs(new Set(likedSlugs)))
  }, [likedSlugs])

  const trackSave = useCallback((slug: string) => {
    const saved = savedSlugs.has(slug)
    const nextSavedSlugs = new Set(savedSlugs)

    if (saved) nextSavedSlugs.delete(slug)
    else nextSavedSlugs.add(slug)

    setSavedSlugs(nextSavedSlugs)

    fetch(`/api/trainings/${slug}/save`, { method: saved ? "DELETE" : "POST" })
      .then((response) => {
        if (response.status === 401) {
          window.location.href = `/login?callbackURL=${encodeURIComponent(window.location.href)}`
          return
        }
        if (!response.ok) throw new Error()
      })
      .catch(() => setSavedSlugs(new Set(savedSlugs)))
  }, [savedSlugs])

  const trackView = useCallback((slug: string) => {
    if (viewedSlugs.current.has(slug)) return

    viewedSlugs.current.add(slug)
    fetch(`/api/trainings/${slug}/views`, { method: "POST" })
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then(({ views }) => {
        if (typeof views !== "number") return
        setTrainingItems((current) => current.map((training) => training.slug === slug ? { ...training, views: `${views}x` } : training))
      })
      .catch(() => viewedSlugs.current.delete(slug))
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Pelatihan Gapai Prestasi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Tingkatkan Skill Lewat Pelatihan Terbaik
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan workshop, bootcamp, dan kelas pengembangan diri untuk mendukung prestasimu.
        </p>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto_auto]">
          <Input
            className="col-span-2 md:col-span-1"
            placeholder="Cari pelatihan..."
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
            icon={RadioButtonIcon}
            label="Format"
            multiple={false}
            options={formats}
            value={[selectedFormat]}
            onChange={(value) => updateFilter(() => setSelectedFormat(value[0] || formats[0]))}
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
          <TabsFilter options={fees} value={selectedFee} onChange={(value) => updateFilter(() => setSelectedFee(value || fees[0]))} />
          <TabsFilter options={locations} value={selectedLocation} onChange={(value) => updateFilter(() => setSelectedLocation(value || locations[0]))} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {pageTrainings.map((training) => (
          <TrainingCard
            dialog={(
              <TrainingReviewDialog
                training={training}
                liked={likedSlugs.has(training.slug)}
                onLike={() => trackLike(training.slug)}
                onSave={() => trackSave(training.slug)}
                saved={savedSlugs.has(training.slug)}
              />
            )}
            key={training.slug}
            liked={likedSlugs.has(training.slug)}
            onLike={() => trackLike(training.slug)}
            onView={() => trackView(training.slug)}
            training={training}
          />
        ))}
      </div>

      {pageTrainings.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">Tidak ada pelatihan yang cocok.</p>
      )}

        <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              aria-disabled={currentPage === 1}
              className={currentPage === 1 ? "pointer-events-none opacity-50" : undefined}
              href="#"
              onClick={(event) => {
                event.preventDefault()
                setPage((page) => Math.max(1, page - 1))
              }}
              text="Sebelumnya"
            />
          </PaginationItem>
          {visiblePages.map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <PaginationLink
                href="#"
                isActive={pageNumber === currentPage}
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
              aria-disabled={currentPage === totalPages}
              className={currentPage === totalPages ? "pointer-events-none opacity-50" : undefined}
              href="#"
              onClick={(event) => {
                event.preventDefault()
                setPage((page) => Math.min(totalPages, page + 1))
              }}
              text="Selanjutnya"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
