import { eq, sql } from "drizzle-orm"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { competition } from "@/db/schema"

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cookieStore = await cookies()
  const cookieName = `viewed-competition-${slug}`
  const viewed = cookieStore.has(cookieName)

  if (!viewed) {
    const [item] = await db.update(competition).set({ views: sql`${competition.views} + 1`, updatedAt: new Date() }).where(eq(competition.slug, slug)).returning({ views: competition.views })
    if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

    const response = NextResponse.json(item)
    response.cookies.set(cookieName, "1", { httpOnly: true, maxAge: 60 * 60 * 24, sameSite: "lax" })
    return response
  }

  const [item] = await db.select({ views: competition.views }).from(competition).where(eq(competition.slug, slug)).limit(1)
  if (!item) return NextResponse.json({ error: "Competition not found" }, { status: 404 })

  return NextResponse.json(item)
}
