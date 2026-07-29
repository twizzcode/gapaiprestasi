import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { savedScholarship, scholarship } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"

async function findScholarship(slug: string) {
  const [item] = await db.select({ id: scholarship.id }).from(scholarship).where(eq(scholarship.slug, slug)).limit(1)
  return item
}

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findScholarship(slug)
  if (!item) return NextResponse.json({ error: "Scholarship not found" }, { status: 404 })

  await db.insert(savedScholarship).values({ scholarshipId: item.id, userId: session.user.id }).onConflictDoNothing()

  return NextResponse.json({ saved: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { slug } = await params
  const item = await findScholarship(slug)
  if (!item) return NextResponse.json({ error: "Scholarship not found" }, { status: 404 })

  await db.delete(savedScholarship).where(and(eq(savedScholarship.scholarshipId, item.id), eq(savedScholarship.userId, session.user.id)))

  return NextResponse.json({ saved: false })
}
