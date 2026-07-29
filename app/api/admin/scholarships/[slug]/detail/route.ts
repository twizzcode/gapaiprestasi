import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()

    const [{ slug }, body] = await Promise.all([params, request.json()])
    const description = typeof body.description === "string" ? body.description : ""

    await db.update(scholarship).set({ description, updatedAt: new Date() }).where(eq(scholarship.slug, slug))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update scholarship detail" }, { status: 500 })
  }
}
