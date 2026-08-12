import { GetObjectCommand } from "@aws-sdk/client-s3"
import { NextResponse } from "next/server"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"
import { r2, r2Bucket } from "@/lib/r2"
import { storageKeyFromFileUrl } from "@/lib/storage"
import { eq } from "drizzle-orm"

export async function GET(_: Request, { params }: { params: Promise<{ id: string; index: string }> }) {
  try {
    await requireAdmin()
    const { id, index } = await params
    const posterIndex = Number(index)
    const [item] = await db.select({ name: competition.slug, posterUrls: competition.posterUrls }).from(competition).where(eq(competition.id, id))
    const key = Number.isInteger(posterIndex) ? storageKeyFromFileUrl(item?.posterUrls?.[posterIndex] ?? null) : null

    if (!item || !key) return NextResponse.json({ error: "Poster tidak ditemukan" }, { status: 404 })

    const object = await r2.send(new GetObjectCommand({ Bucket: r2Bucket, Key: key }))
    const bytes = await object.Body?.transformToByteArray()

    if (!bytes) return NextResponse.json({ error: "Poster tidak ditemukan" }, { status: 404 })

    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Disposition": `attachment; filename="${item.name}-poster-${posterIndex + 1}.${key.split(".").pop() || "webp"}"`,
        "Content-Type": object.ContentType || "application/octet-stream",
      },
    })
  } catch {
    return NextResponse.json({ error: "Gagal download poster" }, { status: 500 })
  }
}
