import { and, eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { likedTraining, training } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"

async function findTraining(slug: string) {
  const [item] = await db.select({ id: training.id }).from(training).where(and(eq(training.slug, slug), eq(training.reviewStatus, "approved"))).limit(1)

  return item
}

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findTraining(slug)
  if (!item) return NextResponse.json({ error: "Training not found" }, { status: 404 })

  const inserted = await db.insert(likedTraining).values({ trainingId: item.id, userId: session.user.id }).onConflictDoNothing().returning({ trainingId: likedTraining.trainingId })
  if (inserted.length > 0) await db.update(training).set({ likes: sql`${training.likes} + 1`, updatedAt: new Date() }).where(eq(training.id, item.id))

  const [updated] = await db.select({ likes: training.likes }).from(training).where(eq(training.id, item.id))

  return NextResponse.json(updated)
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findTraining(slug)
  if (!item) return NextResponse.json({ error: "Training not found" }, { status: 404 })

  const deleted = await db.delete(likedTraining).where(and(eq(likedTraining.trainingId, item.id), eq(likedTraining.userId, session.user.id))).returning({ trainingId: likedTraining.trainingId })
  if (deleted.length > 0) await db.update(training).set({ likes: sql`greatest(${training.likes} - 1, 0)`, updatedAt: new Date() }).where(eq(training.id, item.id))

  const [updated] = await db.select({ likes: training.likes }).from(training).where(eq(training.id, item.id))

  return NextResponse.json(updated)
}
