export type ProgramStatus = "coming_soon" | "open" | "closing_soon" | "ongoing" | "closed" | "finished"

export type TimelineStatus = "upcoming" | "active" | "completed" | "cancelled" | "unconfirmed"

export type CompetitionLevel = "Kampus" | "Regional" | "Nasional" | "Internasional"

export type CompetitionCategory = "Mahasiswa" | "Siswa" | "Umum" | "Riset" | "Kewirausahaan" | "Pengabdian" | "Teknologi"

export type Organizer = {
  id: string
  name: string
  shortName?: string
  logoUrl?: string
  websiteUrl?: string
  type: "government" | "university" | "association" | "company" | "community"
}

export type Eligibility = {
  summary: string
  educationLevels?: string[]
  institutions?: string[]
  faculties?: string[]
  departments?: string[]
  organizations?: string[]
  regions?: string[]
  participantFormat: "Mahasiswa" | "Umum" | "SD" | "SMP" | "SMA" | "individual" | "team" | "organization"
  teamSizeMin?: number
  teamSizeMax?: number
  semesterMin?: number
  semesterMax?: number
  requiresSupervisor?: boolean
  requiresCampusRecommendation?: boolean
  requiresInternalSelection?: boolean
  additionalRequirements?: string[]
}

export type TimelineItem = {
  id: string
  title: string
  description?: string
  startDate?: string
  endDate?: string
  status: TimelineStatus
  sourceUrl?: string
}

export type Deadline = {
  title: string
  date: string
  status: TimelineStatus
}

export type CompetitionScheme = {
  id: string
  name: string
  shortName: string
  description: string
  participantFormat: Eligibility["participantFormat"]
  teamSizeMin?: number
  teamSizeMax?: number
  specialRequirements?: string[]
  documentIds?: string[]
}

export type CompetitionDocument = {
  id: string
  name: string
  description?: string
  category: "guidebook" | "template" | "announcement" | "statement" | "finalist" | "winner" | "presentation" | "recording" | "other"
  year: number
  folder?: string
  fileType?: string
  fileSize?: number
  url: string
  sourceName?: string
  isOfficial: boolean
  isVerified: boolean
  publishedAt?: string
  updatedAt?: string
}

export type ImportantLink = {
  id: string
  label: string
  url: string
  type: "official_website" | "registration" | "instagram" | "youtube" | "announcement" | "contact" | "other"
  isOfficial: boolean
  isVerified: boolean
}

export type CampusInformation = {
  id: string
  universityId: string
  universityName: string
  title: string
  description: string
  sourceUrl?: string
  verificationStatus: "official" | "verified" | "community" | "unverified"
  updatedAt: string
}

export type DiscussionTopic = {
  id: string
  title: string
  category: "Tanya Jawab" | "Cari Tim" | "Seleksi Internal" | "Proposal dan Karya" | "Informasi Kampus" | "Pengalaman Peserta" | "Update Jadwal"
  authorName: string
  authorBadge?: string
  createdAt: string
  replies: number
  views: number
  isAnswered: boolean
  year: number
  universityName?: string
}

export type CompetitionYear = {
  year: number
  logoUrl?: string
  logoStorageKey?: string
  status: ProgramStatus
  summary: string
  description?: string
  registrationMethod: "direct" | "internal_selection" | "university_nomination" | "faculty_nomination" | "invitation"
  eligibility: Eligibility
  timeline: TimelineItem[]
  schemes: CompetitionScheme[]
  documents: CompetitionDocument[]
  folders?: string[]
  links: ImportantLink[]
  nearestDeadline?: Deadline
  campusInformations?: CampusInformation[]
}

export type CompetitionProgram = {
  id: string
  slug: string
  name: string
  shortName?: string
  description: string
  logoUrl?: string
  logoStorageKey?: string
  organizer: Organizer
  level: CompetitionLevel
  category: CompetitionCategory[]
  activeYear: number
  availableYears: number[]
  status: ProgramStatus
  isFeatured: boolean
  isVerified: boolean
  officialWebsite?: string
  registrationUrl?: string
  badges?: string[]
  years: CompetitionYear[]
  discussions: DiscussionTopic[]
}
