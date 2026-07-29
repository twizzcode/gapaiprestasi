"use client"

import { RadioButtonIcon, User03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { CompetitionCard } from "@/components/competition/card"
import { CompetitionReviewDialog } from "@/components/competition/review-dialog"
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

const pageSize = 20
const monthNumbers = new Map([
  ["januari", 0],
  ["februari", 1],
  ["maret", 2],
  ["april", 3],
  ["mei", 4],
  ["juni", 5],
  ["juli", 6],
  ["agustus", 7],
  ["september", 8],
  ["oktober", 9],
  ["november", 10],
  ["desember", 11],
])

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
  registrationUrl?: string
  guideUrl?: string
  instagramUrl?: string
  websiteUrl?: string
  tiktokUrl?: string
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

const participants = ["Mahasiswa", "SMA", "SMP", "SD"]
const fees = ["Gratis & Berbayar", "Gratis", "Berbayar"]
const locations = ["Online & Offline", "Online", "Offline"]

function parseDeadline(value: string) {
  const isoMatch = value.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))

  const match = value.toLowerCase().match(/(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/)
  if (!match) return undefined

  return Date.UTC(Number(match[3]), monthNumbers.get(match[2]) ?? 0, Number(match[1]))
}

function competitionDeadline(competition: Competition) {
  const lastWaveEnd = competition.registrationWaves?.at(-1)?.end
  return lastWaveEnd ? new Date(lastWaveEnd).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : competition.deadline
}

function isBeforeOrOnDeadline(value: string) {
  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const deadline = parseDeadline(value)

  return !deadline || todayTimestamp <= deadline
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
      <DropdownMenuTrigger
        className={`inline-flex h-8 items-center justify-start gap-2 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted ${className ?? ""}`}
      >
        {icon && <HugeiconsIcon icon={icon} className="size-4 shrink-0" />}
        {value.length > 1 && (
          <span className="shrink-0 text-muted-foreground">{value.length}</span>
        )}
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
                  ? [
                      ...value.filter((item) => item !== "Semua Kategori"),
                      option,
                    ]
                  : value.filter((item) => item !== option)
                onChange(
                  nextValue.length === 0 ? ["Semua Kategori"] : nextValue
                )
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

export function LombaClient({ initialCompetitions }: { initialCompetitions: Competition[] }) {
  const router = useRouter()
  const [competitions, setCompetitions] = useState(initialCompetitions)
  const categories = useMemo(() => [
    "Semua Kategori",
    ...Array.from(new Set(competitions.flatMap((competition) => competition.type.split(",").map((type) => type.trim()).filter(Boolean)))),
  ], [competitions])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Semua Kategori",
  ])
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([
    participants[0],
  ])
  const [selectedFee, setSelectedFee] = useState(fees[0])
  const [selectedLocation, setSelectedLocation] = useState(locations[0])
  const [likedSlugs, setLikedSlugs] = useState(() => {
    if (typeof window === "undefined") return new Set<string>()

    return new Set(JSON.parse(localStorage.getItem("likedCompetitions") ?? "[]") as string[])
  })
  const viewedSlugs = useRef(new Set<string>())


  const trackLike = useCallback((slug: string) => {
    const liked = likedSlugs.has(slug)
    const nextLikedSlugs = new Set(likedSlugs)

    if (liked) nextLikedSlugs.delete(slug)
    else nextLikedSlugs.add(slug)

    setLikedSlugs(nextLikedSlugs)
    localStorage.setItem("likedCompetitions", JSON.stringify([...nextLikedSlugs]))

    fetch(`/api/competitions/${slug}/likes`, {
      method: liked ? "DELETE" : "POST",
    })
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((data) => {
        if (!data || typeof data.likes !== "number") return

        const { likes } = data

        setCompetitions((current) =>
          current.map((competition) =>
            competition.slug === slug ? { ...competition, likes } : competition
          )
        )
        router.refresh()
      })
      .catch(() => {
        const rollbackLikedSlugs = new Set(likedSlugs)
        setLikedSlugs(rollbackLikedSlugs)
        localStorage.setItem("likedCompetitions", JSON.stringify([...rollbackLikedSlugs]))
      })
  }, [likedSlugs, router])

  const trackView = useCallback((slug: string) => {
    if (viewedSlugs.current.has(slug)) return

    viewedSlugs.current.add(slug)
    fetch(`/api/competitions/${slug}/views`, { method: "POST" })
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then(({ views }) => {
        if (typeof views !== "number") return

        setCompetitions((current) =>
          current.map((competition) =>
            competition.slug === slug
              ? { ...competition, views: `${views}x` }
              : competition
          )
        )
      })
      .catch(() => {
        viewedSlugs.current.delete(slug)
      })
  }, [])

  useEffect(() => {
    const updateParticipant = (participant: string | null) => {
      if (participant && participants.includes(participant)) {
        setSelectedParticipants([participant])
        setPage(1)
      }
    }
    const handleSchoolLevelChange = (event: Event) =>
      updateParticipant((event as CustomEvent<string>).detail)

    updateParticipant(localStorage.getItem("schoolLevel"))
    window.addEventListener("schoolLevelChange", handleSchoolLevelChange)

    return () =>
      window.removeEventListener("schoolLevelChange", handleSchoolLevelChange)
  }, [])
  const normalizedSearch = search.toLowerCase().trim()
  const filteredCompetitions = useMemo(() => competitions.filter((competition) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      [competition.name, competition.type, competition.organizer].some(
        (value) => value.toLowerCase().includes(normalizedSearch)
      )
    const competitionTypes = competition.type.split(",").map((type) => type.trim())
    const matchesCategory =
      selectedCategories.includes("Semua Kategori") ||
      competitionTypes.some((type) => selectedCategories.includes(type))
    const matchesParticipant =
      selectedParticipants.length === 0 ||
      selectedParticipants.some((participant) =>
        competition.participant.includes(participant)
      )
    const feeType = competition.fee === "Gratis" ? "Gratis" : "Berbayar"
    const matchesFee =
      selectedFee === "Gratis & Berbayar" || selectedFee === feeType
    const matchesLocation =
      selectedLocation === locations[0] ||
      selectedLocation === competition.location
    const isActive = isBeforeOrOnDeadline(competitionDeadline(competition))

    return (
      matchesSearch &&
      matchesCategory &&
      matchesParticipant &&
      matchesFee &&
      matchesLocation &&
      isActive
    )
  }), [competitions, normalizedSearch, selectedCategories, selectedFee, selectedLocation, selectedParticipants])
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompetitions.length / pageSize)
  )
  const pageCompetitions = useMemo(() => filteredCompetitions.slice(
    (page - 1) * pageSize,
    page * pageSize
  ), [filteredCompetitions, page])
  const visiblePages = useMemo(() => pageNumbers(page, totalPages), [page, totalPages])
  const updateFilter = useCallback((callback: () => void) => {
    callback()
    setPage(1)
  }, [])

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
          Temukan informasi lomba dan kompetisi di berbagai bidang untuk
          mengasah kemampuanmu.
        </p>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto]">
          <Input
            className="col-span-2 md:col-span-1"
            placeholder="Cari lomba..."
            value={search}
            onChange={(event) =>
              updateFilter(() => setSearch(event.target.value))
            }
          />
          <DropdownFilter
            className="w-full md:w-40"
            icon={RadioButtonIcon}
            label="Kategori"
            options={categories}
            value={selectedCategories}
            onChange={(value) =>
              updateFilter(() => setSelectedCategories(value))
            }
          />
          <DropdownFilter
            className="w-full md:w-40"
            icon={User03Icon}
            label="Peserta"
            multiple={false}
            options={participants}
            value={selectedParticipants}
            onChange={(value) =>
              updateFilter(() => setSelectedParticipants(value))
            }
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TabsFilter
            options={fees}
            value={selectedFee}
            onChange={(value) =>
              updateFilter(() => setSelectedFee(value || fees[0]))
            }
          />
          <TabsFilter
            options={locations}
            value={selectedLocation}
            onChange={(value) =>
              updateFilter(() => setSelectedLocation(value || locations[0]))
            }
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {pageCompetitions.map((competition) => (
              <CompetitionCard
                competition={competition}
                dialog={(
                  <CompetitionReviewDialog
                    competition={{
                      ...competition,
                      logoUrl: competition.organizerImage,
                      posterUrl: competition.image,
                    }}
                    liked={likedSlugs.has(competition.slug)}
                    onLike={() => trackLike(competition.slug)}
                  />
                )}
                key={competition.slug}
                liked={likedSlugs.has(competition.slug)}
                onLike={() => trackLike(competition.slug)}
                onView={() => trackView(competition.slug)}
              />
            ))}
      </div>

      {pageCompetitions.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">
          Tidak ada lomba yang cocok.
        </p>
      )}

      <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                aria-disabled={page === 1}
                className={
                  page === 1 ? "pointer-events-none opacity-50" : undefined
                }
                href="#"
                onClick={(event) => {
                  event.preventDefault()
                  setPage((page) => Math.max(1, page - 1))
                }}
                text="Sebelumnya"
              />
            </PaginationItem>
            {visiblePages.map(
              (pageNumber) => (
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
              )
            )}
            <PaginationItem>
              <PaginationNext
                aria-disabled={page === totalPages}
                className={
                  page === totalPages
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
                href="#"
                onClick={(event) => {
                  event.preventDefault()
                  setPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }}
                text="Selanjutnya"
              />
            </PaginationItem>
          </PaginationContent>
      </Pagination>
    </div>
  )
}
