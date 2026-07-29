import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function readStringArray(value: unknown) {
  return Array.isArray(value) ? value.map((item) => readString(item)).filter(Boolean) : []
}

function readUrl(value: unknown) {
  const url = readString(value)
  if (!url) return null

  try {
    const parsed = new URL(url)
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null
  } catch {
    return null
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()

    const [{ slug }, body] = await Promise.all([params, request.json()])
    const title = readString(body.title)
    const nextSlug = readString(body.slug)
    const summary = readString(body.summary)
    const badges = readStringArray(body.badges)

    if (!title || !nextSlug || !summary) return NextResponse.json({ error: "Invalid hero data" }, { status: 400 })

    await db.update(scholarship).set({
      title,
      slug: nextSlug,
      summary,
      officialWebsite: readUrl(body.officialWebsite),
      isPublished: body.isPublished === true,
      badges,
      updatedAt: new Date(),
    }).where(eq(scholarship.slug, slug))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update scholarship hero" }, { status: 500 })
  }
}
