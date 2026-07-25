import { eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { competition } from "@/db/schema"

async function updateLikes(slug: string, delta: 1 | -1) {
  const [item] = await db
    .update(competition)
    .set({
      likes:
        delta === 1
          ? sql`${competition.likes} + 1`
          : sql`greatest(${competition.likes} - 1, 0)`,
      updatedAt: new Date(),
    })
    .where(eq(competition.slug, slug))
    .returning({ likes: competition.likes })

  if (!item) {
    return NextResponse.json(
      { error: "Competition not found" },
      { status: 404 }
    )
  }

  return NextResponse.json(item)
}

export async function POST(
  _: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  return updateLikes(slug, 1)
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  return updateLikes(slug, -1)
}
