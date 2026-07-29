import Link from "next/link"

import { cn } from "@/lib/utils"

export const scholarshipTabs = [
  ["summary", "Ringkasan"],
  ["detail", "Detail Beasiswa"],
  ["schemes", "Skema"],
  ["requirements", "Persyaratan"],
  ["timeline", "Timeline"],
] as const

export type ScholarshipTab = (typeof scholarshipTabs)[number][0]

export function isScholarshipTab(value?: string): value is ScholarshipTab {
  return scholarshipTabs.some(([tab]) => tab === value)
}

export function scholarshipTabHref(basePath: string, tab: ScholarshipTab) {
  return tab === "summary" ? basePath : `${basePath}?tab=${tab}`
}

export function ScholarshipDetailTabs({ basePath, activeTab, label = "Tab detail beasiswa" }: { basePath: string; activeTab: ScholarshipTab; label?: string }) {
  return (
    <nav aria-label={label} className="overflow-x-auto rounded-xl border bg-card p-1">
      <div className="flex min-w-max gap-1">
        {scholarshipTabs.map(([id, text]) => (
          <Link key={id} href={scholarshipTabHref(basePath, id)} scroll={false} aria-current={activeTab === id ? "page" : undefined} className={cn("rounded-lg px-3 py-2 text-center text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50", activeTab === id && "bg-secondary text-secondary-foreground")}>{text}</Link>
        ))}
      </div>
    </nav>
  )
}
