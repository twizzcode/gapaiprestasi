import type { ProgramStatus, TimelineStatus } from "@/lib/competition-detail/types"

export const programStatusLabels: Record<ProgramStatus, string> = {
  coming_soon: "Segera Dibuka",
  open: "Dibuka",
  closing_soon: "Segera Ditutup",
  ongoing: "Sedang Berlangsung",
  closed: "Ditutup",
  finished: "Selesai",
}

export const timelineStatusLabels: Record<TimelineStatus, string> = {
  upcoming: "Akan datang",
  active: "Sedang berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  unconfirmed: "Belum dikonfirmasi",
}

export const registrationMethodLabels = {
  direct: "Mandiri",
  internal_selection: "Seleksi internal",
  university_nomination: "Melalui kampus",
  faculty_nomination: "Melalui fakultas",
  invitation: "Undangan",
}

export function formatDate(date?: string) {
  if (!date) return "Belum diumumkan"
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(date))
}

export function formatDateRange(startDate?: string, endDate?: string) {
  if (!startDate && !endDate) return "Jadwal belum dikonfirmasi"
  if (!endDate || startDate === endDate) return formatDate(startDate)
  return `${formatDate(startDate)}–${formatDate(endDate)}`
}

export function daysUntil(date: string) {
  const today = new Date()
  const target = new Date(date)
  const diff = Math.ceil((target.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return "Deadline telah berakhir"
  if (diff === 0) return "Hari ini"
  return `${diff} hari lagi`
}

export function fileSizeLabel(size?: number) {
  if (!size) return "-"
  if (size < 1000000) return `${Math.round(size / 1000)} KB`
  return `${(size / 1000000).toFixed(1)} MB`
}
