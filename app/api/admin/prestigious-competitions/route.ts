import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"
import { storageKeyFromFileUrl } from "@/lib/storage"
import { eq } from "drizzle-orm"

type Payload = {
  logoStorageKey?: string
  year?: { logoUrl?: string; logoStorageKey?: string }
  years?: Array<{ logoUrl?: string; logoStorageKey?: string }>
}

function normalizeLogoStorage(value?: string) {
  return storageKeyFromFileUrl(value) ?? value
}

function normalizePayload<T extends Payload | null | undefined>(payload: T) {
  if (!payload) return payload

  const years = payload.years?.map((year) => {
    const logoStorageKey = normalizeLogoStorage(year.logoStorageKey ?? year.logoUrl)

    return { ...year, logoUrl: logoStorageKey, logoStorageKey }
  })
  const year = payload.year ? { ...payload.year, logoUrl: normalizeLogoStorage(payload.year.logoStorageKey ?? payload.year.logoUrl), logoStorageKey: normalizeLogoStorage(payload.year.logoStorageKey ?? payload.year.logoUrl) } : undefined

  return {
    ...payload,
    logoStorageKey: normalizeLogoStorage(payload.logoStorageKey),
    ...(year ? { year } : {}),
    ...(years ? { years } : {}),
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
    
    const body = await request.json()
    const id = crypto.randomUUID()
    
    await db.insert(prestigiousCompetition).values({
      id,
      name: body.name,
      slug: body.slug,
      category: body.category,
      participant: body.participant,
      organizer: body.organizer,
      requirement: body.requirement,
      deadline: body.deadline,
      payload: normalizePayload(body.payload) ?? null,
      stars: Number(body.stars) || 0,
      isPublished: body.isPublished ?? true,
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
    const nextData = "payload" in data ? { ...data, payload: normalizePayload(data.payload) } : data
    
    await db.update(prestigiousCompetition)
      .set({
        ...nextData,
        updatedAt: new Date(),
      })
      .where(eq(prestigiousCompetition.id, id))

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
    
    await db.delete(prestigiousCompetition).where(eq(prestigiousCompetition.id, id))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { error: "Failed to delete competition" },
      { status: 500 }
    )
  }
}
