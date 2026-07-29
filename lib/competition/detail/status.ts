import type { CompetitionYear, ProgramStatus } from "./types"

export const programStatusLabels: Record<ProgramStatus, string> = {
  coming_soon: "Segera Dibuka",
  open: "Dibuka",
  closing_soon: "Segera Ditutup",
  ongoing: "Berlangsung",
  closed: "Ditutup",
  finished: "Selesai",
}

export const programStatusClassNames: Record<ProgramStatus, string> = {
  coming_soon: "bg-yellow-500/10 text-yellow-600",
  open: "bg-emerald-500/10 text-emerald-600",
  closing_soon: "bg-yellow-500/10 text-yellow-600",
  ongoing: "bg-blue-500/10 text-blue-600",
  closed: "bg-red-500/10 text-red-600",
  finished: "bg-muted text-muted-foreground",
}

function parseDate(value?: string) {
  if (!value) return 0
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? Date.parse(`${value}T00:00:00Z`) : timestamp
}

export function statusFromSchedule(year: CompetitionYear): ProgramStatus {
  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const deadlineTimestamp = parseDate(year.nearestDeadline?.date)
  if (!deadlineTimestamp) return year.status
  if (todayTimestamp <= deadlineTimestamp) return "open"

  const lastTimelineTimestamp = Math.max(...year.timeline.map((item) => parseDate(item.endDate) || parseDate(item.startDate)))
  return lastTimelineTimestamp && todayTimestamp <= lastTimelineTimestamp ? "ongoing" : "closed"
}

export const programStatusRanks: Record<ProgramStatus, number> = {
  open: 0,
  closing_soon: 1,
  ongoing: 2,
  coming_soon: 3,
  closed: 4,
  finished: 5,
}
