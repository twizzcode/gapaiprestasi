import { eq, sql } from "drizzle-orm"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { training } from "@/db/schema"

export async function POST(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cookieStore = await cookies()
  const cookieName = `viewed-training-${slug}`
  const viewed = cookieStore.has(cookieName)

  if (!viewed) {
    const [item] = await db.update(training).set({ views: sql`${training.views} + 1`, updatedAt: new Date() }).where(eq(training.slug, slug)).returning({ views: training.views })
    if (!item) return NextResponse.json({ error: "Training not found" }, { status: 404 })

    const response = NextResponse.json(item)
    response.cookies.set(cookieName, "1", { httpOnly: true, maxAge: 60 * 60 * 24, sameSite: "lax" })
    return response
  }

  const [item] = await db.select({ views: training.views }).from(training).where(eq(training.slug, slug)).limit(1)
  if (!item) return NextResponse.json({ error: "Training not found" }, { status: 404 })

  return NextResponse.json(item)
}
