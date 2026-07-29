import { cache } from "react"
import { eq, desc } from "drizzle-orm"

import { db } from "@/db"
import { scholarship } from "@/db/schema"
import type { Scholarship } from "@/data/scholarships"

export type ScholarshipRow = typeof scholarship.$inferSelect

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

function parseIndonesianDate(value: string) {
  const isoMatch = value.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))

  const fullMatches = [...value.toLowerCase().matchAll(/(\d{1,2})(?:-(\d{1,2}))?\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/g)]
  const fullMatch = fullMatches.at(-1)
  if (fullMatch) return Date.UTC(Number(fullMatch[4]), monthNumbers.get(fullMatch[3]) ?? 0, Number(fullMatch[2] ?? fullMatch[1]))

  const monthMatch = value.toLowerCase().match(/(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/)
  if (!monthMatch) return undefined

  const month = monthNumbers.get(monthMatch[1]) ?? 0
  return Date.UTC(Number(monthMatch[2]), month + 1, 0)
}

function scholarshipStatus(row: ScholarshipRow): Scholarship["status"] {
  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const deadline = parseIndonesianDate(row.deadline)

  if (deadline && todayTimestamp <= deadline) return "Terbuka"

  const lastTimeline = Math.max(0, ...row.timeline.map((item) => parseIndonesianDate(item.date) ?? 0))
  return lastTimeline && todayTimestamp <= lastTimeline ? "Berlangsung" : "Ditutup"
}

export function rowToScholarship(row: ScholarshipRow): Scholarship {
  return {
    slug: row.slug,
    title: row.title,
    levels: row.levels,
    badges: row.badges ?? [],
    type: row.type,
    sktm: row.sktm,
    universities: row.universities,
    organizer: row.organizer,
    basis: row.basis,
    deadline: row.deadline,
    status: scholarshipStatus(row),
    stars: row.stars,
    summary: row.summary,
    description: row.description,
    officialWebsite: row.officialWebsite ?? undefined,
    requirements: row.requirements,
    schemes: row.schemes,
    documents: row.documents,
    links: row.links,
    timeline: row.timeline,
    years: row.years as Scholarship["years"],
    isPublished: row.isPublished,
  }
}

export function createBlankScholarshipValues() {
  const id = crypto.randomUUID()
  const title = "Beasiswa Baru"
  const year = new Date().getFullYear()
  const now = new Date()

  return {
    id,
    slug: `beasiswa-baru-${id.slice(0, 8)}`,
    title,
    levels: [],
    badges: [],
    type: "Full",
    sktm: "Tidak",
    universities: [],
    organizer: "",
    basis: "",
    deadline: "",
    status: "Terbuka",
    stars: 0,
    summary: "Deskripsi singkat beasiswa baru.",
    description: JSON.stringify([{ title: "Detail Beasiswa", content: "" }]),
    officialWebsite: null,
    requirements: [],
    schemes: [],
    documents: [],
    links: [],
    timeline: [],
    years: { [year]: { title, levels: [], badges: [], type: "Full", sktm: "Tidak", universities: [], organizer: "", basis: "", deadline: "", status: "Terbuka", summary: "Deskripsi singkat beasiswa baru.", description: JSON.stringify([{ title: "Detail Beasiswa", content: "" }]), requirements: [], schemes: [], timeline: [] } },
    isPublished: false,
    createdAt: now,
    updatedAt: now,
  }
}

export const getPublishedScholarships = cache(async () => {
  const rows = await db.select().from(scholarship).where(eq(scholarship.isPublished, true)).orderBy(desc(scholarship.stars))
  return rows.map(rowToScholarship)
})

export const getScholarshipBySlug = cache(async (slug: string) => {
  const [row] = await db.select().from(scholarship).where(eq(scholarship.slug, slug))
  return row ? rowToScholarship(row) : null
})

export const getPublishedScholarship = cache(async (slug: string) => {
  const item = await getScholarshipBySlug(slug)
  return item?.isPublished ? item : null
})

export const getPublishedScholarshipSlugs = cache(async () => db.select({ slug: scholarship.slug }).from(scholarship).where(eq(scholarship.isPublished, true)))
