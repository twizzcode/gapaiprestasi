export const competitionTabs = [
  ["summary", "Ringkasan"],
  ["detail", "Detail Program"],
  ["schemes", "Cabang / Skema"],
  ["timeline", "Timeline"],
] as const

export type CompetitionTab = (typeof competitionTabs)[number][0]

export function isCompetitionTab(value?: string): value is CompetitionTab {
  return competitionTabs.some(([id]) => id === value)
}
