import { count, eq } from "drizzle-orm"

import { db } from "@/db"
import { competition, prestigiousCompetition, scholarship } from "@/db/schema"

export default async function AdminPage() {
  const [[{ total: totalCompetitions }], [{ total: totalPrestigiousCompetitions }], [{ total: totalScholarships }]] = await Promise.all([
    db.select({ total: count() }).from(competition).where(eq(competition.reviewStatus, "approved")),
    db.select({ total: count() }).from(prestigiousCompetition).where(eq(prestigiousCompetition.isPublished, true)),
    db.select({ total: count() }).from(scholarship).where(eq(scholarship.isPublished, true)),
  ])

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard Admin</h1>
        <p className="mt-2 text-muted-foreground">
          Kelola konten lomba, lomba bergengsi, dan beasiswa
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Total Lomba</h3>
          <p className="mt-2 text-3xl font-semibold">{totalCompetitions}</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Lomba Bergengsi</h3>
          <p className="mt-2 text-3xl font-semibold">{totalPrestigiousCompetitions}</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Beasiswa</h3>
          <p className="mt-2 text-3xl font-semibold">{totalScholarships}</p>
        </div>
      </div>
    </div>
  )
}
