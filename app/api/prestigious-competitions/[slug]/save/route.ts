import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { prestigiousCompetition, savedPrestigiousCompetition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"

async function findCompetition(slug: string) {
  const [item] = await db
    .select({ id: prestigiousCompetition.id })
    .from(prestigiousCompetition)
    .where(eq(prestigiousCompetition.slug, slug))
    .limit(1)

  return item
}

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findCompetition(slug)

  if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

  await db
    .insert(savedPrestigiousCompetition)
    .values({ competitionId: item.id, userId: session.user.id })
    .onConflictDoNothing()

  return NextResponse.json({ saved: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findCompetition(slug)

  if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

  await db
    .delete(savedPrestigiousCompetition)
    .where(and(eq(savedPrestigiousCompetition.competitionId, item.id), eq(savedPrestigiousCompetition.userId, session.user.id)))

  return NextResponse.json({ saved: false })
}
