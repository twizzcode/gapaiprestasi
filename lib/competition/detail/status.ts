import type { ProgramStatus } from "./types"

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

export const programStatusRanks: Record<ProgramStatus, number> = {
  open: 0,
  closing_soon: 1,
  ongoing: 2,
  coming_soon: 3,
  closed: 4,
  finished: 5,
}
