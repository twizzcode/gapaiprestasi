import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { competitionPriceRange, formatCompetitionDate } from "@/lib/competition/utils"
import { r2, r2Bucket } from "@/lib/r2"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { storageKeyFromFileUrl } from "@/lib/storage"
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
      guideUrl: item.guideUrl ?? undefined,
      image: storageFileUrl(item.posterUrls?.[0]),
      instagramUrl: item.organizerInstagram ?? undefined,
      organizerImage: storageFileUrl(item.logoUrl),
      posterUrls: storageFileUrls(item.posterUrls),
      registrationWaves: item.registrationWaves ?? undefined,
      tiktokUrl: item.organizerTiktok ?? undefined,
      websiteUrl: item.organizerWebsite ?? undefined,
      views: `${item.views}x`,
    }))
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

  return key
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

function formDigits(formData: FormData, key: string) {
  return formString(formData, key).replace(/\D/g, "")
}

function formJsonStringArray(formData: FormData, key: string) {
  try {
    const value = JSON.parse(formString(formData, key))

    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : []
  } catch {
    return []
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const formData = await request.formData()
    const id = crypto.randomUUID()
    const name = String(formData.get("eventTitle") || "")
    const organizer = String(formData.get("organizerName") || "")
    const categories = formJsonStringArray(formData, "categoriesJson")
    const waveNumbers = Array.from(new Set(Array.from(formData.keys()).map((key) => key.match(/^registrationStart-(\d+)$/)?.[1]).filter((value): value is string => Boolean(value)))).sort((a, b) => Number(a) - Number(b))
    const registrationWaves = waveNumbers.map((wave) => ({
      start: formString(formData, `registrationStart-${wave}`),
      end: formString(formData, `registrationEnd-${wave}`),
      fees: Object.fromEntries(categories.map((category, index) => [category, formDigits(formData, `registrationFee-${wave}-${index}`)])),
    }))
    const deadlineValue = registrationWaves.at(-1)?.end ?? ""
    const feeValues = registrationWaves.flatMap((wave) => Object.values(wave.fees).map(Number))
    const logo = formData.get("organizerLogo")
    const posters = formData.getAll("eventPoster").filter((file): file is File => file instanceof File && file.size > 0)

    if (!name || !organizer || categories.length === 0 || registrationWaves.length === 0 || registrationWaves.some((wave) => !wave.start || !wave.end || Object.values(wave.fees).some((fee) => fee === ""))) {
      return NextResponse.json(
        { error: "Lengkapi semua data lomba terlebih dahulu" },
        { status: 400 }
      )
    }

    if (posters.length === 0) {
      return NextResponse.json(
        { error: "Upload minimal 1 poster" },
        { status: 400 }
      )
    }

    if (posters.length > maxCompetitionPosterFiles || posters.reduce((total, file) => total + file.size, 0) > maxCompetitionPosterTotalSize) {
      return NextResponse.json(
        { error: "Poster maksimal 5 file dan total 5MB" },
        { status: 400 }
      )
    }

    const logoKey =
      logo instanceof File && logo.size > 0
        ? storageKeyFromFileUrl(await uploadFile(logo, `competitions/${id}/logo.${extension(logo)}`))
        : null
    const posterKeys = await Promise.all(
      posters.slice(0, 5).map(async (poster, index) => storageKeyFromFileUrl(await uploadFile(
        poster,
        `competitions/${id}/poster-${index + 1}.${extension(poster)}`
      )))
    )
    const posterUrls = posterKeys.filter((key): key is string => Boolean(key))
    const logoUrl = logoKey

    try {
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
        submitterId: session?.user.id ?? null,
        reviewStatus: "pending",
        reviewedAt: null,
        likes: 0,
        views: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    } catch (error) {
      const uploadedKeys = [logoUrl, ...posterUrls].filter((key): key is string => Boolean(key))
      await Promise.allSettled(uploadedKeys.map((key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key: key }))))
      throw error
    }

    return NextResponse.json({ id })
  } catch {
    return NextResponse.json(
      { error: "Failed to submit competition" },
      { status: 500 }
    )
  }
}
