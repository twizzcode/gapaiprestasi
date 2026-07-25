import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { NextRequest, NextResponse } from "next/server"

import { requireAdmin } from "@/lib/auth-utils"
import { r2, r2Bucket } from "@/lib/r2"

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "file"
}

function extension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || file.type.split("/").pop() || "bin"
}

export async function POST(request: NextRequest) {
  await requireAdmin()

  const formData = await request.formData()
  const file = formData.get("file")
  const slug = slugify(String(formData.get("slug") ?? "competition"))
  const storageId = slugify(String(formData.get("id") ?? slug))
  const year = slugify(String(formData.get("year") ?? new Date().getFullYear()))
  const purpose = String(formData.get("purpose") ?? "document")
  const folder = String(formData.get("folder") ?? "")
    .split("/")
    .map((item) => item.trim())
    .filter(Boolean)
    .map(slugify)
    .join("/")

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "File required" }, { status: 400 })
  }

  const documentSlug = slugify(file.name.replace(/\.[^/.]+$/, ""))
  const key = purpose === "logo"
    ? `prestigious-competitions/${storageId}/hero/logo-${crypto.randomUUID().slice(0, 8)}.${extension(file)}`
    : `prestigious-competitions/${storageId}/${year}/documents/${folder ? `${folder}/` : ""}${documentSlug}-${crypto.randomUUID().slice(0, 8)}.${extension(file)}`

  await r2.send(new PutObjectCommand({
    Bucket: r2Bucket,
    Key: key,
    Body: Buffer.from(await file.arrayBuffer()),
    ContentType: file.type,
  }))

  return NextResponse.json({
    key,
    url: `/api/files?key=${encodeURIComponent(key)}`,
    fileType: extension(file).toUpperCase(),
    fileSize: file.size,
  })
}

export async function DELETE(request: NextRequest) {
  await requireAdmin()

  const { searchParams } = new URL(request.url)
  const key = searchParams.get("key")

  if (!key) return NextResponse.json({ error: "Key required" }, { status: 400 })

  await r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key: key }))

  return NextResponse.json({ success: true })
}
