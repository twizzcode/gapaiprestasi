export const dateFormat = { day: "numeric", month: "long", year: "numeric" } as const

export function formatCompetitionDate(value: string | Date) {
  return value ? new Date(value).toLocaleDateString("id-ID", dateFormat) : "-"
}

export function formatCompetitionPrice(value: string | number) {
  const price = Number(value || 0)
  return price > 0 ? `Rp ${price.toLocaleString("id-ID")}` : "Gratis"
}

export function competitionPriceRange(values: number[]) {
  const fees = values.filter((value) => Number.isFinite(value))
  const min = Math.min(...fees)
  const max = Math.max(...fees)

  if (fees.length === 0 || max === 0) return "Gratis"
  if (min === max) return formatCompetitionPrice(max)
  return `${min > 0 ? formatCompetitionPrice(min) : "Gratis"} - ${formatCompetitionPrice(max)}`
}

export function competitionSocialUrl(value?: string | null, domain?: string) {
  if (!value) return
  const trimmed = value.trim()
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed
  if (!domain) return trimmed ? `https://${trimmed}` : undefined

  const username = trimmed.replace(/^@/, "").trim()
  return username ? `https://${domain}${domain.endsWith("@") ? "" : "/"}${username}` : undefined
}

export function pageNumbers(currentPage: number, totalPages: number) {
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}
