import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db } from "@/db"
import { scholarship } from "@/db/schema"
import { requireAdmin } from "@/lib/auth-utils"

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function readUrl(value: unknown) {
  const url = readString(value)
  if (!url) return null

  try {
    const parsed = new URL(url)
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null
  } catch {
    return null
  }
}

type Document = { title: string; type: string; url: string }
type Link = { title: string; url: string }

function readDocuments(value: unknown): Document[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => ({
    title: readString(item?.title) || "Dokumen",
    type: readString(item?.type) || "PDF",
    url: readUrl(item?.url) || "#",
  }))
}

function readLinks(value: unknown): Link[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => ({
    title: readString(item?.title) || "Link",
    url: readUrl(item?.url) || "#",
  }))
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()

    const [{ slug }, body] = await Promise.all([params, request.json()])
    const documents = readDocuments(body.documents)
    const links = readLinks(body.links)

    await db.update(scholarship).set({
      documents,
      links,
      updatedAt: new Date(),
    }).where(eq(scholarship.slug, slug))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to update scholarship sidebar" }, { status: 500 })
  }
}
