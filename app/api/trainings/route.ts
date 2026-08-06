import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { desc, eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db } from "@/db"
import { training } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"
import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { competitionPriceRange, formatCompetitionDate } from "@/lib/competition/utils"
import { r2, r2Bucket } from "@/lib/r2"
import { storageKeyFromFileUrl } from "@/lib/storage"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"

export async function GET() {
  const trainings = await db.select().from(training).where(eq(training.reviewStatus, "approved")).orderBy(desc(training.createdAt))

  return NextResponse.json(trainings.map((item) => ({
    ...item,
    image: storageFileUrl(item.posterUrls?.[0]),
    organizerImage: storageFileUrl(item.logoUrl),
    logoUrl: storageFileUrl(item.logoUrl),
    posterUrls: storageFileUrls(item.posterUrls),
    registrationWaves: item.registrationWaves ?? undefined,
    views: `${item.views}x`,
  })))
}

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"])
const maxLogoSize = 500 * 1024

function extension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || file.type.split("/").pop() || "bin"
}

async function hasValidImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  const isGif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46
  const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50

  return isJpeg || isPng || isGif || isWebp
}

async function isValidImage(file: File) {
  return allowedImageTypes.has(file.type) && file.size > 0 && await hasValidImageSignature(file)
}

async function uploadFile(file: File, key: string) {
  await r2.send(new PutObjectCommand({ Bucket: r2Bucket, Key: key, Body: Buffer.from(await file.arrayBuffer()), ContentType: file.type }))

  return key
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

function socialUsername(value: FormDataEntryValue | null) {
  return String(value || "").trim().replace(/^@+/, "")
}

function formString(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim()
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const formData = await request.formData()
    const id = crypto.randomUUID()
    const name = formString(formData, "eventTitle")
    const category = formString(formData, "category")
    const format = formString(formData, "format")
    const organizer = formString(formData, "organizerName")
    const registrationWaves = [{
      start: formString(formData, "registrationStart-1"),
      end: formString(formData, "registrationEnd-1"),
      fees: { [category]: formString(formData, "registrationFee-1-0") || "0" },
    }]
    const logo = formData.get("organizerLogo")
    const posters = formData.getAll("eventPoster").filter((file): file is File => file instanceof File && file.size > 0)

    if (!name || !category || !format || !organizer || !registrationWaves[0].start || !registrationWaves[0].end) {
      return NextResponse.json({ error: "Lengkapi semua data pelatihan terlebih dahulu" }, { status: 400 })
    }

    if (posters.length === 0) return NextResponse.json({ error: "Upload minimal 1 poster" }, { status: 400 })
    if (logo instanceof File && logo.size > maxLogoSize) return NextResponse.json({ error: "Logo maksimal 500KB" }, { status: 400 })
    if (logo instanceof File && logo.size > 0 && !(await isValidImage(logo))) return NextResponse.json({ error: "Logo harus file gambar" }, { status: 400 })
    if ((await Promise.all(posters.map(isValidImage))).some((valid) => !valid)) return NextResponse.json({ error: "Poster harus file gambar" }, { status: 400 })
    if (posters.length > maxCompetitionPosterFiles || posters.reduce((total, file) => total + file.size, 0) > maxCompetitionPosterTotalSize) return NextResponse.json({ error: "Poster maksimal 5 file dan total 5MB" }, { status: 400 })

    const logoKey = logo instanceof File && logo.size > 0 ? storageKeyFromFileUrl(await uploadFile(logo, `trainings/${id}/logo.${extension(logo)}`)) : null
    const posterUrls = (await Promise.all(posters.map(async (poster, index) => storageKeyFromFileUrl(await uploadFile(poster, `trainings/${id}/poster-${index + 1}.${extension(poster)}`))))).filter((key): key is string => Boolean(key))

    try {
      await db.insert(training).values({
        id,
        name,
        slug: `${slugify(name)}-${id.slice(0, 8)}`,
        type: category,
        format,
        organizer,
        description: formString(formData, "eventCaption"),
        participant: formString(formData, "participant"),
        fee: competitionPriceRange([Number(formString(formData, "registrationFee-1-0") || 0)]),
        location: formString(formData, "activityType"),
        deadline: formatCompetitionDate(registrationWaves[0].end),
        registrationUrl: formString(formData, "registrationLink") || null,
        organizerAddress: formString(formData, "organizerAddress") || null,
        organizerDescription: formString(formData, "organizerDescription") || null,
        organizerInstagram: socialUsername(formData.get("organizerInstagram")) || null,
        organizerTiktok: socialUsername(formData.get("organizerTiktok")) || null,
        organizerWebsite: formString(formData, "organizerWebsite") || null,
        organizerWhatsapp: formString(formData, "organizerWhatsapp") || null,
        registrationWaves,
        posterUrls,
        logoUrl: logoKey,
        submitterId: session?.user.id ?? null,
        reviewStatus: "pending",
        reviewedAt: null,
        likes: 0,
        views: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    } catch (error) {
      await Promise.allSettled([logoKey, ...posterUrls].filter((key): key is string => Boolean(key)).map((key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key: key }))))
      throw error
    }

    return NextResponse.json({ id })
  } catch {
    return NextResponse.json({ error: "Gagal mengirim pelatihan ke database" }, { status: 500 })
  }
}
