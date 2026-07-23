import { NextResponse } from "next/server"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"
import { eq } from "drizzle-orm"

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params

    await db
      .update(competition)
      .set({
        reviewStatus: "approved",
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(competition.id, id))

    return NextResponse.redirect(new URL("/lomba", _.url))
  } catch {
    return NextResponse.json({ error: "Failed to approve competition" }, { status: 500 })
  }
}
