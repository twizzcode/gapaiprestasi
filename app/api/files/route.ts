import { GetObjectCommand } from "@aws-sdk/client-s3"
import { NextRequest, NextResponse } from "next/server"

import { r2, r2Bucket } from "@/lib/r2"

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key")

  if (!key) {
    return NextResponse.json({ error: "Key required" }, { status: 400 })
  }

  const object = await r2.send(new GetObjectCommand({ Bucket: r2Bucket, Key: key }))

  if (!object.Body) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  return new NextResponse(object.Body.transformToWebStream(), {
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Type": object.ContentType ?? "application/octet-stream",
    },
  })
}
