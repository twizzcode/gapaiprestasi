import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { savedTraining, training } from "@/db/schema"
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

  await db.insert(savedTraining).values({ trainingId: item.id, userId: session.user.id }).onConflictDoNothing()

  return NextResponse.json({ saved: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findTraining(slug)

  if (!item) return NextResponse.json({ error: "Training not found" }, { status: 404 })

  await db.delete(savedTraining).where(and(eq(savedTraining.trainingId, item.id), eq(savedTraining.userId, session.user.id)))

  return NextResponse.json({ saved: false })
}
