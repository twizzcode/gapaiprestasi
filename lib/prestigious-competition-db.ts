import { cache } from "react"
import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm"
import type { SQL } from "drizzle-orm"
import type { CompetitionCategory, CompetitionLevel, CompetitionProgram, CompetitionYear, ProgramStatus } from "@/lib/competition/detail/types"

export type PrestigiousCompetitionRow = typeof prestigiousCompetition.$inferSelect
export type PrestigiousSort = "star" | "status"
export type PrestigiousPublishedFilter = "all" | "published" | "draft"

type Payload = {
  shortName?: string
  description?: string
  level?: CompetitionLevel
  category?: CompetitionCategory[]
  activeYear?: number
  availableYears?: number[]
  status?: ProgramStatus
  officialWebsite?: string
  registrationUrl?: string
  logoStorageKey?: string
  year?: CompetitionYear
  years?: CompetitionYear[]
  badges?: string[]
}

function statusFromText(value: string): ProgramStatus {
  if (["coming_soon", "open", "closing_soon", "ongoing", "closed", "finished"].includes(value)) return value as ProgramStatus
  if (value === "Dibuka") return "open"
  if (value === "Extend") return "closing_soon"
  if (value === "Tutup") return "closed"
  return "open"
}

function participantFromText(value: string): CompetitionYear["eligibility"]["participantFormat"] {
  if (["Mahasiswa", "Umum", "SD", "SMP", "SMA"].includes(value)) return value as CompetitionYear["eligibility"]["participantFormat"]
  if (value === "individual" || value === "Individu") return "Mahasiswa"
  return "Umum"
}

function parseDate(value?: string) {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined
}

function formatIndonesianDate(value: string) {
  const timestamp = parseDate(value)
  if (!timestamp) return value

  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(timestamp)
}

function statusFromSchedule(year: CompetitionYear): ProgramStatus {
  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const deadlineTimestamp = parseDate(year.nearestDeadline?.date)
  if (!deadlineTimestamp) return year.status
  if (todayTimestamp <= deadlineTimestamp) return "open"

  const lastTimelineTimestamp = Math.max(...year.timeline.map((item) => parseDate(item.endDate) ?? parseDate(item.startDate) ?? 0))
  return lastTimelineTimestamp && todayTimestamp <= lastTimelineTimestamp ? "ongoing" : "finished"
}

export function createBlankPrestigiousCompetitionValues() {
  const id = crypto.randomUUID()
  const year = new Date().getFullYear()
  const now = new Date()
  const blankYear = {
    year,
    status: "open",
    summary: "",
    description: "",
    registrationMethod: "direct",
    eligibility: {
      summary: "",
      participantFormat: "Mahasiswa",
      additionalRequirements: [],
    },
    timeline: [],
    schemes: [],
    documents: [],
    links: [],
  }

  return {
    id,
    name: "Lomba Baru",
    slug: `lomba-baru-${id.slice(0, 8)}`,
    category: "",
    participant: "Mahasiswa",
    organizer: "",
    requirement: "",
    deadline: "",
    status: "open",
    logoUrl: null,
    payload: {
      shortName: "Lomba Baru",
      description: "",
      level: "Nasional",
      category: [],
      activeYear: year,
      availableYears: [year],
      status: "open",
      officialWebsite: "",
      registrationUrl: "",
      years: [blankYear],
      badges: [],
    },
    stars: 0,
    isPublished: true,
    createdAt: now,
    updatedAt: now,
  }
}

function fallbackYear(row: PrestigiousCompetitionRow): CompetitionYear {
  const year = new Date().getFullYear()

  return {
    year,
    status: statusFromText(row.status),
    summary: `${row.name} diselenggarakan oleh ${row.organizer}.`,
    description: String((row.payload as Payload | null)?.description ?? row.requirement),
    registrationMethod: "direct",
    eligibility: {
      summary: row.requirement,
      participantFormat: participantFromText(row.participant),
      additionalRequirements: [row.requirement],
    },
    timeline: [],
    schemes: [],
    documents: [],
    links: [],
    nearestDeadline: row.deadline ? { title: "Deadline pendaftaran", date: row.deadline, status: "active" } : undefined,
  }
}

export function rowToCompetitionProgram(row: PrestigiousCompetitionRow): CompetitionProgram & { isPublished: boolean } {
  const payload = row.payload as Payload | null
  const yearItems = payload?.years?.length ? payload.years : [payload?.year ?? fallbackYear(row)]
  const year = yearItems.find((item) => item.year === payload?.activeYear) ?? yearItems[0]
  const years = payload?.availableYears?.length ? payload.availableYears : yearItems.map((item) => item.year)

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: payload?.shortName ?? row.name,
    description: payload?.description ?? year.description ?? row.requirement,
    logoUrl: row.logoUrl ?? undefined,
    logoStorageKey: payload?.logoStorageKey,
    organizer: {
      id: row.organizer.toLowerCase().replaceAll(" ", "-"),
      name: row.organizer,
      shortName: row.organizer,
      websiteUrl: payload?.officialWebsite,
      type: "government",
    },
    level: payload?.level ?? "Nasional",
    category: payload?.category ?? row.category.split(",").map((item) => item.trim()).filter(Boolean) as CompetitionCategory[],
    activeYear: payload?.activeYear ?? year.year,
    availableYears: years,
    status: payload?.status ?? statusFromText(row.status),
    isFeatured: true,
    isVerified: true,
    isPublished: row.isPublished,
    officialWebsite: payload?.officialWebsite,
    registrationUrl: payload?.registrationUrl,
    badges: payload?.badges,
    years: yearItems,
    discussions: [],
  }
}

export function rowToPrestigiousTableRow(row: PrestigiousCompetitionRow) {
  const program = rowToCompetitionProgram(row)
  const year = program.years.find((item) => item.year === program.activeYear) ?? program.years[0]

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: program.category.join(", "),
    participant: year.eligibility.participantFormat,
    organizer: program.organizer.name,
    requirement: year.eligibility.summary,
    deadline: formatIndonesianDate(year.nearestDeadline?.date ?? row.deadline),
    status: statusFromSchedule(year),
    stars: row.stars,
    logoUrl: row.logoUrl,
  }
}

export function prestigiousSearch(query: string) {
  return query
    ? or(
        ilike(prestigiousCompetition.name, `%${query}%`),
        ilike(prestigiousCompetition.category, `%${query}%`),
        ilike(prestigiousCompetition.participant, `%${query}%`),
        ilike(prestigiousCompetition.organizer, `%${query}%`),
        ilike(prestigiousCompetition.requirement, `%${query}%`),
        ilike(prestigiousCompetition.deadline, `%${query}%`),
        ilike(prestigiousCompetition.status, `%${query}%`)
      )
    : undefined
}

export const getPublishedPrestigiousCompetitionSlugs = cache(async () => db.select({ slug: prestigiousCompetition.slug }).from(prestigiousCompetition).where(eq(prestigiousCompetition.isPublished, true)))

const statusRankSql = sql<number>`case ${prestigiousCompetition.status} when 'open' then 0 when 'closing_soon' then 1 when 'ongoing' then 2 when 'coming_soon' then 3 when 'closed' then 4 when 'finished' then 5 else 6 end`

function pageOffset(total: number, pageSize: number, page: number) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)

  return { totalPages, currentPage, offset: (currentPage - 1) * pageSize }
}

export async function getPublishedPrestigiousCompetitionPage({ page, pageSize, query, sort, participant }: { page: number; pageSize: number; query: string; sort: PrestigiousSort; participant?: string }) {
  const search = prestigiousSearch(query)
  const participantFilter = participant ? ilike(prestigiousCompetition.participant, `%${participant}%`) : undefined
  const filters = [eq(prestigiousCompetition.isPublished, true), search, participantFilter].filter(Boolean) as SQL[]
  const where = filters.length > 1 ? and(...filters) : filters[0]
  const [{ total }] = await db.select({ total: count() }).from(prestigiousCompetition).where(where)
  const { currentPage, offset } = pageOffset(total, pageSize, page)
  const orderBy = sort === "status" ? [statusRankSql, desc(prestigiousCompetition.stars)] : [desc(prestigiousCompetition.stars)]
  const rows = await db.select().from(prestigiousCompetition).where(where).orderBy(...orderBy).limit(pageSize).offset(offset)

  return { rows, total, page: currentPage }
}

export function prestigiousAdminFilters(query: string, status: string, published: PrestigiousPublishedFilter) {
  const filters: SQL[] = []
  const search = prestigiousSearch(query)

  if (search) filters.push(search)
  if (published !== "all") filters.push(eq(prestigiousCompetition.isPublished, published === "published"))

  return filters
}

export async function getPrestigiousCompetitionAdminPage({ page, pageSize, query, status, published }: { page: number; pageSize: number; query: string; status: string; published: PrestigiousPublishedFilter }) {
  const filters = prestigiousAdminFilters(query, status, published)
  const where = filters.length ? and(...filters) : undefined
  const dbRows = where
    ? await db.select().from(prestigiousCompetition).where(where).orderBy(desc(prestigiousCompetition.createdAt))
    : await db.select().from(prestigiousCompetition).orderBy(desc(prestigiousCompetition.createdAt))
  const filteredRows = status === "all" ? dbRows : dbRows.filter((row) => rowToPrestigiousTableRow(row).status === status)
  const { currentPage, offset } = pageOffset(filteredRows.length, pageSize, page)

  return { rows: filteredRows.slice(offset, offset + pageSize), total: filteredRows.length, page: currentPage }
}

export const getPrestigiousCompetitionProgram = cache(async (slug: string) => {
  const [row] = await db.select().from(prestigiousCompetition).where(eq(prestigiousCompetition.slug, slug))
  return row ? rowToCompetitionProgram(row) : null
})

export const getPublishedPrestigiousCompetitionProgram = cache(async (slug: string) => {
  const [row] = await db.select().from(prestigiousCompetition).where(and(eq(prestigiousCompetition.slug, slug), eq(prestigiousCompetition.isPublished, true)))
  return row ? rowToCompetitionProgram(row) : null
})
