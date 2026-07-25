import type { CompetitionCategory, CompetitionLevel, CompetitionProgram, CompetitionYear, ProgramStatus } from "./types"

type ProgramSeed = {
  slug: string
  name: string
  shortName: string
  category: CompetitionCategory[]
  participant: "individual" | "team" | "organization"
  organizer: string
  requirement: string
  deadline: string
  status: ProgramStatus
  level: CompetitionLevel
  description: string
  schemes: string[]
}

const seeds: ProgramSeed[] = [
  {
    slug: "osn-nasional",
    name: "OSN Nasional",
    shortName: "OSN",
    category: ["Siswa", "Riset"],
    participant: "individual",
    organizer: "Puspresnas",
    requirement: "Siswa aktif SD-SMA",
    deadline: "2026-06-30",
    status: "open",
    level: "Nasional",
    description: "Olimpiade sains nasional untuk siswa berprestasi dari jenjang SD, SMP, dan SMA melalui seleksi berjenjang.",
    schemes: ["Matematika", "IPA", "Fisika", "Kimia", "Biologi"],
  },
  {
    slug: "fls2n",
    name: "FLS2N",
    shortName: "FLS2N",
    category: ["Siswa"],
    participant: "team",
    organizer: "Kemendikdasmen",
    requirement: "Rekomendasi sekolah",
    deadline: "2026-07-12",
    status: "closed",
    level: "Nasional",
    description: "Festival dan Lomba Seni Siswa Nasional untuk pengembangan talenta seni peserta didik melalui seleksi sekolah hingga nasional.",
    schemes: ["Vokal Solo", "Tari Kreasi", "Desain Poster", "Film Pendek", "Kriya"],
  },
  {
    slug: "kihajar-stem",
    name: "Kihajar STEM",
    shortName: "Kihajar",
    category: ["Siswa", "Teknologi"],
    participant: "team",
    organizer: "Pusdatin",
    requirement: "Tim 3 siswa",
    deadline: "2026-07-24",
    status: "closing_soon",
    level: "Nasional",
    description: "Kompetisi berbasis sains, teknologi, rekayasa, dan matematika untuk melatih pemecahan masalah secara kolaboratif.",
    schemes: ["Basic", "Intermediate", "Advanced", "STEM Project", "Final Challenge"],
  },
]

function makeYear(seed: ProgramSeed, year: number): CompetitionYear {
  const active = year === 2026
  const finished = year < 2026
  const titlePrefix = seed.shortName

  return {
    year,
    status: finished ? "finished" : seed.status,
    summary: `${seed.name} ${year} diselenggarakan oleh ${seed.organizer}. Persyaratan utama: ${seed.requirement}.`,
    description: seed.description,
    registrationMethod: seed.participant === "individual" ? "direct" : "internal_selection",
    eligibility: {
      summary: seed.requirement,
      educationLevels: seed.category.includes("Mahasiswa") ? ["D3", "D4", "S1"] : ["SD", "SMP", "SMA"],
      institutions: [seed.participant === "individual" ? "Sekolah terdaftar" : "Sekolah asal peserta"],
      participantFormat: seed.participant,
      teamSizeMin: seed.participant === "individual" ? 1 : seed.slug === "kihajar-stem" ? 3 : 2,
      teamSizeMax: seed.participant === "individual" ? 1 : seed.slug === "kihajar-stem" ? 3 : 5,
      requiresSupervisor: seed.participant !== "individual",
      requiresCampusRecommendation: false,
      requiresInternalSelection: seed.participant !== "individual",
      additionalRequirements: [seed.requirement, "Mengikuti ketentuan pedoman resmi", "Data peserta valid dari sekolah"],
    },
    timeline: [
      {
        id: `${seed.slug}-${year}-sosialisasi`,
        title: "Sosialisasi",
        description: `Sosialisasi ${titlePrefix} ${year} dan publikasi pedoman awal.`,
        startDate: `${year}-02-01`,
        endDate: `${year}-02-10`,
        status: "completed",
      },
      {
        id: `${seed.slug}-${year}-daftar`,
        title: "Pendaftaran",
        description: seed.participant === "individual" ? "Peserta mendaftar melalui portal resmi." : "Sekolah melakukan seleksi dan mendaftarkan tim.",
        startDate: `${year}-03-01`,
        endDate: seed.deadline.replace("2026", String(year)),
        status: active && seed.status !== "closed" ? "active" : "completed",
      },
      {
        id: `${seed.slug}-${year}-seleksi`,
        title: "Seleksi tahap awal",
        description: "Seleksi administrasi dan penilaian awal oleh penyelenggara.",
        startDate: `${year}-08-05`,
        endDate: `${year}-08-20`,
        status: active ? "upcoming" : "completed",
      },
      {
        id: `${seed.slug}-${year}-pengumuman`,
        title: "Pengumuman finalis",
        description: "Finalis diumumkan melalui kanal resmi penyelenggara.",
        startDate: `${year}-09-10`,
        status: active ? "upcoming" : "completed",
      },
      {
        id: `${seed.slug}-${year}-final`,
        title: "Final nasional",
        description: active ? "Perkiraan berdasarkan penyelenggaraan tahun sebelumnya." : "Babak final nasional dan pengumuman pemenang.",
        startDate: `${year}-10-10`,
        endDate: `${year}-10-15`,
        status: active ? "unconfirmed" : "completed",
      },
    ],
    schemes: seed.schemes.map((scheme, index) => ({
      id: `${seed.slug}-${year}-${index}`,
      name: scheme,
      shortName: scheme,
      description: `Cabang ${scheme} pada ${seed.name} ${year}.`,
      participantFormat: seed.participant,
      teamSizeMin: seed.participant === "individual" ? 1 : 2,
      teamSizeMax: seed.slug === "kihajar-stem" ? 3 : seed.participant === "individual" ? 1 : 5,
      specialRequirements: [seed.requirement],
      documentIds: [`${seed.slug}-${year}-pedoman`],
    })),
    documents: ["Pedoman", "Panduan Pendaftaran", "Surat Pengumuman", finished ? "Daftar Pemenang" : "Daftar Finalis"].map((name, index) => ({
      id: `${seed.slug}-${year}-${index}`,
      name: `${name} ${seed.name} ${year}`,
      category: index === 0 ? "guidebook" : index === 1 ? "other" : index === 2 ? "announcement" : finished ? "winner" : "finalist",
      year,
      folder: seed.slug === "osn-nasional" && year === 2026 ? (index < 2 ? "Pedoman dan Pendaftaran" : "Pengumuman") : undefined,
      fileType: "PDF",
      fileSize: 700000 + index * 180000,
      url: `https://example.com/${seed.slug}/${year}/${index}`,
      sourceName: seed.organizer,
      isOfficial: true,
      isVerified: true,
      updatedAt: `${year}-02-${String(10 + index).padStart(2, "0")}`,
    })),
    links: ["Website resmi", "Portal pendaftaran", "Pengumuman resmi", "Kontak penyelenggara"].map((label, index) => ({
      id: `${seed.slug}-${year}-link-${index}`,
      label,
      url: `https://example.com/${seed.slug}/${year}/link-${index}`,
      type: index === 0 ? "official_website" : index === 1 ? "registration" : index === 2 ? "announcement" : "contact",
      isOfficial: true,
      isVerified: true,
    })),
    nearestDeadline: {
      title: active && seed.status !== "closed" ? "Deadline pendaftaran" : "Deadline telah berakhir",
      date: seed.deadline.replace("2026", String(year)),
      status: active && seed.status !== "closed" ? "active" : "completed",
    },
    campusInformations: [
      {
        id: `${seed.slug}-${year}-school-1`,
        universityId: "sman-1",
        universityName: "SMAN 1",
        title: `Informasi ${seed.name} ${year} untuk siswa SMAN 1`,
        description: "Koordinasi seleksi internal dan rekomendasi peserta dikelola pembina sekolah.",
        verificationStatus: "verified",
        updatedAt: `${year}-02-15`,
      },
      {
        id: `${seed.slug}-${year}-school-2`,
        universityId: "smpn-2",
        universityName: "SMPN 2",
        title: `Seleksi internal ${seed.name} ${year}`,
        description: "Peserta diminta memantau pengumuman sekolah dan melengkapi data identitas sebelum pendaftaran.",
        verificationStatus: "community",
        updatedAt: `${year}-02-18`,
      },
    ],
  }
}

export const competitionPrograms: CompetitionProgram[] = seeds.map((seed) => ({
  id: seed.slug,
  slug: seed.slug,
  name: seed.name,
  shortName: seed.shortName,
  description: seed.description,
  organizer: {
    id: seed.organizer.toLowerCase().replaceAll(" ", "-"),
    name: seed.organizer,
    shortName: seed.organizer,
    websiteUrl: `https://${seed.slug}.com`,
    type: "government",
  },
  level: seed.level,
  category: seed.category,
  activeYear: 2026,
  availableYears: [2026, 2025, 2024],
  status: seed.status,
  isFeatured: true,
  isVerified: true,
  officialWebsite: `https://${seed.slug}.com`,
  registrationUrl: `https://${seed.slug}.com/daftar`,
  years: [makeYear(seed, 2026), makeYear(seed, 2025), makeYear(seed, 2024)],
  discussions: [
    { id: `${seed.slug}-d1`, title: `Kapan pendaftaran ${seed.name} dibuka?`, category: "Tanya Jawab", authorName: "Rani", authorBadge: "Pengguna Terverifikasi", createdAt: "2026-02-12", replies: 8, views: 124, isAnswered: true, year: 2026 },
    { id: `${seed.slug}-d2`, title: seed.participant === "individual" ? "Tips latihan tahap awal" : "Cari anggota tim untuk seleksi sekolah", category: seed.participant === "individual" ? "Pengalaman Peserta" : "Cari Tim", authorName: "Bima", authorBadge: "Alumni Peserta", createdAt: "2026-02-14", replies: 5, views: 89, isAnswered: false, year: 2026 },
    { id: `${seed.slug}-d3`, title: `Pengalaman ikut ${seed.name} 2025`, category: "Pengalaman Peserta", authorName: "Nadia", authorBadge: "Finalis", createdAt: "2025-03-01", replies: 12, views: 240, isAnswered: true, year: 2025 },
    { id: `${seed.slug}-d4`, title: `Arsip pengumuman ${seed.name} 2024`, category: "Update Jadwal", authorName: "Dimas", authorBadge: "Moderator", createdAt: "2024-05-25", replies: 10, views: 310, isAnswered: true, year: 2024 },
  ],
}))

export function getCompetitionProgram(slug: string) {
  return competitionPrograms.find((program) => program.slug === slug)
}
