import { NextResponse } from "next/server"
import { eq, sql } from "drizzle-orm"

import { db } from "@/db"
import { competition } from "@/db/schema"

export async function POST(
  _: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const [item] = await db
    .update(competition)
    .set({
      views: sql`${competition.views} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(competition.slug, slug))
    .returning({ views: competition.views })

  if (!item) {
    return NextResponse.json(
      { error: "Competition not found" },
      { status: 404 }
    )
  }

  return NextResponse.json(item)
}
