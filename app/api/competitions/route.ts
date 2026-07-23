import { PutObjectCommand } from "@aws-sdk/client-s3"
import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { requireAuth } from "@/lib/auth-utils"
import { r2, r2Bucket } from "@/lib/r2"
import { desc, eq } from "drizzle-orm"

export async function GET() {
  const competitions = await db
    .select()
    .from(competition)
    .where(eq(competition.reviewStatus, "approved"))
    .orderBy(desc(competition.createdAt))

  return NextResponse.json(
    competitions.map((item) => ({
      ...item,
      image: item.posterUrl ?? undefined,
      organizerImage: item.logoUrl ?? undefined,
      views: `${item.views}x`,
    }))
  )
}

function extension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || file.type.split("/").pop() || "bin"
}

async function uploadFile(file: File, key: string) {
  await r2.send(new PutObjectCommand({
    Bucket: r2Bucket,
    Key: key,
    Body: Buffer.from(await file.arrayBuffer()),
    ContentType: file.type,
  }))

  return `/api/files?key=${encodeURIComponent(key)}`
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()
    const formData = await request.formData()
    const id = crypto.randomUUID()
    const name = String(formData.get("eventTitle") || "")
    const organizer = String(formData.get("organizerName") || "")
    const fee = Number(formData.get("registrationFee-1") || 0)
    const deadlineValue = String(formData.get("registrationEnd-1") || "")
    const logo = formData.get("organizerLogo")
    const poster = formData.get("eventPoster")
    const payload = Object.fromEntries(Array.from(formData.entries()).filter(([, value]) => !(value instanceof File)))
    const logoUrl = logo instanceof File && logo.size > 0 ? await uploadFile(logo, `competitions/${id}/logo.${extension(logo)}`) : null
    const posterUrl = poster instanceof File && poster.size > 0 ? await uploadFile(poster, `competitions/${id}/poster.${extension(poster)}`) : null

    await db.insert(competition).values({
      id,
      name,
      slug: `${slugify(name)}-${id.slice(0, 8)}`,
      type: String(formData.get("category") || ""),
      organizer,
      description: String(formData.get("eventCaption") || ""),
      participant: String(formData.get("participant") || ""),
      fee: fee > 0 ? `Rp ${fee.toLocaleString("id-ID")}` : "Gratis",
      location: String(formData.get("activityType") || ""),
      deadline: deadlineValue ? new Date(deadlineValue).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "",
      registrationUrl: String(formData.get("registrationLink") || "") || null,
      logoUrl,
      posterUrl,
      payload,
      submitterId: session.user.id,
      reviewStatus: "pending",
      reviewedAt: null,
      likes: 0,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ id })
  } catch {
    return NextResponse.json({ error: "Failed to submit competition" }, { status: 500 })
  }
}
