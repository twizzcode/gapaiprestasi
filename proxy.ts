import { NextRequest, NextResponse } from "next/server"

const authHost = process.env.BETTER_AUTH_LOGIN_HOST ?? (process.env.NODE_ENV === "production" ? "gapaiprestasi.id" : "lvh.me:3000")

function normalizeCallbackURL(request: NextRequest) {
  const callbackURL = request.nextUrl.searchParams.get("callbackURL")

  if (callbackURL) {
    const url = new URL(callbackURL)

    if (url.hostname === "localhost") {
      url.host = authHost
    }

    return url.toString()
  }

  if (request.nextUrl.hostname === "localhost") {
    const url = request.nextUrl.clone()
    url.host = authHost
    url.pathname = "/"
    url.search = ""
    return url.toString()
  }

  return `${request.nextUrl.origin}/`
}

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || ""
  const url = request.nextUrl.clone()
  
  if (request.nextUrl.pathname === "/login" && hostname !== authHost) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.protocol = request.nextUrl.protocol
    loginUrl.host = authHost
    if (!loginUrl.searchParams.has("callbackURL")) {
      loginUrl.searchParams.set("callbackURL", normalizeCallbackURL(request))
    }
    return NextResponse.redirect(loginUrl)
  }
  
  if (hostname.startsWith("admin.")) {
    if (url.pathname === "/") {
      url.pathname = "/admin"
      return NextResponse.rewrite(url)
    }
    
    if (!url.pathname.startsWith("/admin") && !url.pathname.startsWith("/api") && !url.pathname.startsWith("/_next")) {
      url.pathname = `/admin${url.pathname}`
      return NextResponse.rewrite(url)
    }
  }
  
  const appPath = /^\/(beasiswa|changelog|lomba|lomba-bergengsi|panduan|pelatihan|pengaturan|simpan)(\/|$)/
  if (
    (hostname.startsWith("app.") && !url.pathname.startsWith("/api") && !url.pathname.startsWith("/login") && !url.pathname.startsWith("/_next") && !url.pathname.startsWith("/app")) ||
    (hostname === authHost && process.env.CLOUDFLARE_WORKER === "1" && appPath.test(url.pathname))
  ) {
    url.pathname = `/app${url.pathname}`
    return NextResponse.rewrite(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
