import { and, eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { prestigiousCompetition, starredPrestigiousCompetition } from "@/db/schema"
import { requireAuth } from "@/lib/auth-utils"

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const session = await requireAuth()
    const { slug } = await params

    const [item] = await db.select({ id: prestigiousCompetition.id }).from(prestigiousCompetition).where(eq(prestigiousCompetition.slug, slug)).limit(1)
    if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

    const inserted = await db.insert(starredPrestigiousCompetition).values({
      userId: session.user.id,
      competitionId: item.id,
    }).onConflictDoNothing().returning({ competitionId: starredPrestigiousCompetition.competitionId })

    if (inserted.length > 0) {
      await db.update(prestigiousCompetition).set({
        stars: sql`${prestigiousCompetition.stars} + 1`,
        updatedAt: new Date(),
      }).where(eq(prestigiousCompetition.id, item.id))
    }

    const [updated] = await db.select({ stars: prestigiousCompetition.stars }).from(prestigiousCompetition).where(eq(prestigiousCompetition.id, item.id))
    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json({ error: "Failed to star competition" }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const session = await requireAuth()
    const { slug } = await params

    const [item] = await db.select({ id: prestigiousCompetition.id }).from(prestigiousCompetition).where(eq(prestigiousCompetition.slug, slug)).limit(1)
    if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

    const deleted = await db.delete(starredPrestigiousCompetition).where(
      and(eq(starredPrestigiousCompetition.userId, session.user.id), eq(starredPrestigiousCompetition.competitionId, item.id))
    ).returning({ competitionId: starredPrestigiousCompetition.competitionId })

    if (deleted.length > 0) {
      await db.update(prestigiousCompetition).set({
        stars: sql`greatest(${prestigiousCompetition.stars} - 1, 0)`,
        updatedAt: new Date(),
      }).where(eq(prestigiousCompetition.id, item.id))
    }

    const [updated] = await db.select({ stars: prestigiousCompetition.stars }).from(prestigiousCompetition).where(eq(prestigiousCompetition.id, item.id))
    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json({ error: "Failed to unstar competition" }, { status: 500 })
  }
}
