import { eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"

async function updateStars(slug: string, delta: 1 | -1) {
  const [item] = await db
    .update(prestigiousCompetition)
    .set({
      stars:
        delta === 1
          ? sql`${prestigiousCompetition.stars} + 1`
          : sql`greatest(${prestigiousCompetition.stars} - 1, 0)`,
      updatedAt: new Date(),
    })
    .where(eq(prestigiousCompetition.slug, slug))
    .returning({ stars: prestigiousCompetition.stars })

  if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

  return NextResponse.json(item)
}

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return updateStars(slug, 1)
}

export async function DELETE(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return updateStars(slug, -1)
}
