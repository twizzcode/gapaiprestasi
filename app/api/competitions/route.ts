import { PutObjectCommand } from "@aws-sdk/client-s3"
import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { requireAuth } from "@/lib/auth-utils"
import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { competitionPriceRange, formatCompetitionDate } from "@/lib/competition/utils"
import { r2, r2Bucket, r2FileUrl } from "@/lib/r2"
import { desc, eq } from "drizzle-orm"

export async function GET() {
  const competitions = await db
    .select()
    .from(competition)
    .where(eq(competition.reviewStatus, "approved"))
    .orderBy(desc(competition.createdAt))

  return NextResponse.json(
    competitions.map((item) => {
      const payload = item.payload as Record<string, unknown> | null

      return {
        ...item,
        guideUrl: item.guideUrl ?? (typeof payload?.guideLink === "string" ? payload.guideLink : undefined),
        image: item.posterUrl ?? undefined,
        instagramUrl: item.organizerInstagram ?? (typeof payload?.organizerInstagram === "string" ? payload.organizerInstagram : undefined),
        organizerImage: item.logoUrl ?? undefined,
        registrationWaves: item.registrationWaves ?? undefined,
        tiktokUrl: item.organizerTiktok ?? (typeof payload?.organizerTiktok === "string" ? payload.organizerTiktok : undefined),
        websiteUrl: item.organizerWebsite ?? (typeof payload?.organizerWebsite === "string" ? payload.organizerWebsite : undefined),
        views: `${item.views}x`,
      }
    })
  )
}

function extension(file: File) {
  return (
    file.name.split(".").pop()?.toLowerCase() ||
    file.type.split("/").pop() ||
    "bin"
  )
}

async function uploadFile(file: File, key: string) {
  await r2.send(
    new PutObjectCommand({
      Bucket: r2Bucket,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
    })
  )

  return r2FileUrl(key)
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function socialUsername(value: FormDataEntryValue | null) {
  return String(value || "").trim().replace(/^@+/, "")
}

function formString(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim()
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()
    const formData = await request.formData()
    const id = crypto.randomUUID()
    const name = String(formData.get("eventTitle") || "")
    const organizer = String(formData.get("organizerName") || "")
    const categories = formString(formData, "category").split(", ").filter(Boolean)
    const waveNumbers = Array.from(new Set(Array.from(formData.keys()).map((key) => key.match(/^registrationStart-(\d+)$/)?.[1]).filter((value): value is string => Boolean(value)))).sort((a, b) => Number(a) - Number(b))
    const registrationWaves = waveNumbers.map((wave) => ({
      start: formString(formData, `registrationStart-${wave}`),
      end: formString(formData, `registrationEnd-${wave}`),
      fees: Object.fromEntries(categories.map((category) => [category, formString(formData, `registrationFee-${wave}-${category}`)])),
    }))
    const deadlineValue = registrationWaves.at(-1)?.end ?? ""
    const feeValues = registrationWaves.flatMap((wave) => Object.values(wave.fees).map(Number))
    const logo = formData.get("organizerLogo")
    const posters = formData.getAll("eventPoster").filter((file): file is File => file instanceof File && file.size > 0)
    const payload = {
      ...Object.fromEntries(
        Array.from(formData.entries()).filter(
          ([, value]) => !(value instanceof File)
        )
      ),
      organizerInstagram: socialUsername(formData.get("organizerInstagram")),
      organizerTiktok: socialUsername(formData.get("organizerTiktok")),
    }
    if (posters.length > maxCompetitionPosterFiles || posters.reduce((total, file) => total + file.size, 0) > maxCompetitionPosterTotalSize) {
      return NextResponse.json(
        { error: "Poster maksimal 5 file dan total 5MB" },
        { status: 400 }
      )
    }

    const logoUrl =
      logo instanceof File && logo.size > 0
        ? await uploadFile(logo, `competitions/${id}/logo.${extension(logo)}`)
        : null
    const posterUrls = await Promise.all(
      posters.slice(0, 5).map((poster, index) => uploadFile(
        poster,
        `competitions/${id}/poster-${index + 1}.${extension(poster)}`
      ))
    )
    const posterUrl = posterUrls[0] ?? null

    await db.insert(competition).values({
      id,
      name,
      slug: `${slugify(name)}-${id.slice(0, 8)}`,
      type: categories.join(", "),
      organizer,
      description: String(formData.get("eventCaption") || ""),
      participant: String(formData.get("participant") || ""),
      fee: competitionPriceRange(feeValues),
      location: String(formData.get("activityType") || ""),
      deadline: deadlineValue ? formatCompetitionDate(deadlineValue) : "",
      registrationUrl: formString(formData, "registrationLink") || null,
      guideUrl: formString(formData, "guideLink") || null,
      organizerAddress: formString(formData, "organizerAddress") || null,
      organizerDescription: formString(formData, "organizerDescription") || null,
      organizerInstagram: socialUsername(formData.get("organizerInstagram")) || null,
      organizerTiktok: socialUsername(formData.get("organizerTiktok")) || null,
      organizerWebsite: formString(formData, "organizerWebsite") || null,
      organizerWhatsapp: formString(formData, "organizerWhatsapp") || null,
      categories,
      registrationWaves,
      posterUrls,
      logoUrl,
      posterUrl,
      payload: { ...payload, categories, registrationWaves, posterUrls },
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
    return NextResponse.json(
      { error: "Failed to submit competition" },
      { status: 500 }
    )
  }
}
