export const statusClassNames = {
  Terbuka: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Berlangsung: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Ditutup: "bg-muted text-muted-foreground",
} as const

export type Scholarship = {
  slug: string
  title: string
  levels: string[]
  badges?: string[]
  type: string
  sktm: string
  universities: string[]
  organizer: string
  basis: string
  deadline: string
  status: keyof typeof statusClassNames
  stars: number
  summary: string
  description: string
  officialWebsite?: string
  requirements: Array<string | { title: string; content: string }>
  schemes: Array<{ title: string; description: string }>
  documents: Array<{ title: string; url: string; type: string }>
  links: Array<{ title: string; url: string }>
  timeline: Array<{ title: string; date: string; description: string }>
  years?: Record<number, ScholarshipYear>
  isPublished?: boolean
}

export type ScholarshipYear = Omit<Scholarship, "slug" | "stars" | "documents" | "links" | "years">

export const scholarships: Scholarship[] = []

export function institutionLabel(universities: string[]) {
  if (universities.length === 0) return "Semua Universitas"
  if (universities.length === 1) return universities[0]

  return `${universities.length} universitas`
}

export function getScholarship(slug: string) {
  return scholarships.find((scholarship) => scholarship.slug === slug)
}
