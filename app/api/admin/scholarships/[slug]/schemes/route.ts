import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()

    const [{ slug }, body] = await Promise.all([params, request.json()])
    const schemes = Array.isArray(body.schemes) ? body.schemes.map((item: unknown) => {
      if (!item || typeof item !== "object") return null

      const field = item as { title?: unknown; description?: unknown }
      const title = typeof field.title === "string" ? field.title.trim() : ""
      const description = typeof field.description === "string" ? field.description.trim() : ""
      return title || description ? { title, description } : null
    }).filter((item: { title: string; description: string } | null): item is { title: string; description: string } => Boolean(item)) : []

    await db.update(scholarship).set({ schemes, updatedAt: new Date() }).where(eq(scholarship.slug, slug))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update scholarship schemes" }, { status: 500 })
  }
}
