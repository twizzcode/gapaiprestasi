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

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()

    const [{ slug }, body] = await Promise.all([params, request.json()])
    const summary = readString(body.summary)
    const organizer = readString(body.organizer)
    const type = readString(body.type)
    const basis = readString(body.basis)
    const deadline = readString(body.deadline)
    const universities = readStringArray(body.universities)
    const levels = readStringArray(body.levels)

    if (!summary || !type) return NextResponse.json({ error: "Invalid summary data" }, { status: 400 })

    await db.update(scholarship).set({
      summary,
      organizer,
      type,
      basis,
      deadline,
      universities,
      levels,
      updatedAt: new Date(),
    }).where(eq(scholarship.slug, slug))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update scholarship summary" }, { status: 500 })
  }
}
