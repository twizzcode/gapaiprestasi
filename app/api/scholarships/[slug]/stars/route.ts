import { eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship } from "@/db/schema"

async function updateStars(slug: string, delta: 1 | -1) {
  const [item] = await db
    .update(scholarship)
    .set({
      stars: delta === 1 ? sql`${scholarship.stars} + 1` : sql`greatest(${scholarship.stars} - 1, 0)`,
      updatedAt: new Date(),
    })
    .where(eq(scholarship.slug, slug))
    .returning({ stars: scholarship.stars })

  if (!item) return NextResponse.json({ error: "Scholarship not found" }, { status: 404 })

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
