import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"
import { NextRequest, NextResponse } from "next/server"

const handler = toNextJsHandler(auth)

const allowedOrigins = [
  "http://localhost:3000",
  "http://lvh.me:3000",
  "http://app.lvh.me:3000",
  "http://admin.lvh.me:3000",
  "https://gapaiprestasi.id",
  "https://app.gapaiprestasi.id",
  "https://admin.gapaiprestasi.id",
]

function addCorsHeaders(response: Response, origin: string | null) {
  const headers = new Headers(response.headers)
  if (origin && allowedOrigins.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin)
    headers.set("Access-Control-Allow-Credentials", "true")
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization")
  }
  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin")
  const response = await handler.GET(request)
  return addCorsHeaders(response, origin)
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin")
  const response = await handler.POST(request)
  return addCorsHeaders(response, origin)
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin")
  const response = new NextResponse(null, { status: 204 })
  return addCorsHeaders(response, origin)
}
