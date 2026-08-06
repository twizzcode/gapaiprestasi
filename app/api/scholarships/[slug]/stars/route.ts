import { and, eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship, starredScholarship } from "@/db/schema"
import { requireAuth } from "@/lib/auth-utils"

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const session = await requireAuth()
    const { slug } = await params

    const [item] = await db.select({ id: scholarship.id }).from(scholarship).where(eq(scholarship.slug, slug)).limit(1)
    if (!item) return NextResponse.json({ error: "Scholarship not found" }, { status: 404 })

    const inserted = await db.insert(starredScholarship).values({
      userId: session.user.id,
      scholarshipId: item.id,
    }).onConflictDoNothing().returning({ scholarshipId: starredScholarship.scholarshipId })

    if (inserted.length > 0) {
      await db.update(scholarship).set({
        stars: sql`${scholarship.stars} + 1`,
        updatedAt: new Date(),
      }).where(eq(scholarship.id, item.id))
    }

    const [updated] = await db.select({ stars: scholarship.stars }).from(scholarship).where(eq(scholarship.id, item.id))
    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json({ error: "Failed to star scholarship" }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const session = await requireAuth()
    const { slug } = await params

    const [item] = await db.select({ id: scholarship.id }).from(scholarship).where(eq(scholarship.slug, slug)).limit(1)
    if (!item) return NextResponse.json({ error: "Scholarship not found" }, { status: 404 })

    const deleted = await db.delete(starredScholarship).where(
      and(eq(starredScholarship.userId, session.user.id), eq(starredScholarship.scholarshipId, item.id))
    ).returning({ scholarshipId: starredScholarship.scholarshipId })

    if (deleted.length > 0) {
      await db.update(scholarship).set({
        stars: sql`greatest(${scholarship.stars} - 1, 0)`,
        updatedAt: new Date(),
      }).where(eq(scholarship.id, item.id))
    }

    const [updated] = await db.select({ stars: scholarship.stars }).from(scholarship).where(eq(scholarship.id, item.id))
    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json({ error: "Failed to unstar scholarship" }, { status: 500 })
  }
}
