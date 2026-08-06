import { and, eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { competition, likedCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"

async function findCompetition(slug: string) {
  const [item] = await db.select({ id: competition.id }).from(competition).where(eq(competition.slug, slug)).limit(1)

  return item
}

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findCompetition(slug)
  if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

  const inserted = await db.insert(likedCompetition).values({ competitionId: item.id, userId: session.user.id }).onConflictDoNothing().returning({ competitionId: likedCompetition.competitionId })
  if (inserted.length > 0) await db.update(competition).set({ likes: sql`${competition.likes} + 1`, updatedAt: new Date() }).where(eq(competition.id, item.id))

  const [updated] = await db.select({ likes: competition.likes }).from(competition).where(eq(competition.id, item.id))

  return NextResponse.json(updated)
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findCompetition(slug)
  if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

  const deleted = await db.delete(likedCompetition).where(and(eq(likedCompetition.competitionId, item.id), eq(likedCompetition.userId, session.user.id))).returning({ competitionId: likedCompetition.competitionId })
  if (deleted.length > 0) await db.update(competition).set({ likes: sql`greatest(${competition.likes} - 1, 0)`, updatedAt: new Date() }).where(eq(competition.id, item.id))

  const [updated] = await db.select({ likes: competition.likes }).from(competition).where(eq(competition.id, item.id))

  return NextResponse.json(updated)
}
