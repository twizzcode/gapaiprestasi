import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"
import { eq } from "drizzle-orm"

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
    
    const body = await request.json()
    const id = crypto.randomUUID()
    
    await db.insert(competition).values({
      id,
      name: body.name,
      slug: body.slug,
      type: body.type,
      organizer: body.organizer,
      description: body.description,
      participant: body.participant,
      fee: body.fee,
      location: body.location,
      deadline: body.deadline,
      registrationUrl: body.registrationUrl || null,
      logoUrl: null,
      submitterId: null,
      reviewStatus: "approved",
      reviewedAt: new Date(),
      likes: 0,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ success: true, id })
  } catch {
    return NextResponse.json(
      { error: "Failed to create competition" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdmin()
    
    const body = await request.json()
    const { id, ...data } = body
    
    await db.update(competition)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(competition.id, id))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { error: "Failed to update competition" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin()
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    
    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 })
    }
    
    await db.delete(competition).where(eq(competition.id, id))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { error: "Failed to delete competition" },
      { status: 500 }
    )
  }
}
