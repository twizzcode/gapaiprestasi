import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"
import { eq } from "drizzle-orm"
import type { CompetitionCategory, CompetitionLevel, CompetitionProgram, CompetitionYear, ProgramStatus } from "@/lib/competition-detail/types"

export type PrestigiousCompetitionRow = typeof prestigiousCompetition.$inferSelect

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

export function rowToCompetitionProgram(row: PrestigiousCompetitionRow): CompetitionProgram {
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
    officialWebsite: payload?.officialWebsite,
    registrationUrl: payload?.registrationUrl,
    badges: payload?.badges,
    years: yearItems,
    discussions: [],
  }
}

export async function getPrestigiousCompetitionRows() {
  return db.select().from(prestigiousCompetition)
}

export async function getPrestigiousCompetitionProgram(slug: string) {
  const [row] = await db.select().from(prestigiousCompetition).where(eq(prestigiousCompetition.slug, slug))
  return row ? rowToCompetitionProgram(row) : null
}
