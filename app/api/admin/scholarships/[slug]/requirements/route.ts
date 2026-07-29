import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()

    const [{ slug }, body] = await Promise.all([params, request.json()])
    const requirements = Array.isArray(body.requirements) ? body.requirements.map((item: unknown) => {
      if (typeof item === "string") return item.trim()
      if (!item || typeof item !== "object") return ""

      const field = item as { title?: unknown; content?: unknown }
      const title = typeof field.title === "string" ? field.title.trim() : ""
      const content = typeof field.content === "string" ? field.content.trim() : ""
      return title || content ? { title, content } : ""
    }).filter(Boolean) : []

    await db.update(scholarship).set({ requirements, updatedAt: new Date() }).where(eq(scholarship.slug, slug))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update scholarship requirements" }, { status: 500 })
  }
}
