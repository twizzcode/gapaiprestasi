export function storageKeyFromFileUrl(url?: string | null) {
  if (!url) return null
  if (!/^https?:\/\//.test(url) && !url.startsWith("/api/files?")) return url

  const [path, query = ""] = url.split("?")
  const key = new URLSearchParams(query).get("key")
  if (path === "/api/files" && key) return key

  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "")
  if (publicUrl && url.startsWith(`${publicUrl}/`)) return url.slice(publicUrl.length + 1)

  try {
    const parsed = new URL(url)
    if (parsed.hostname === "cdn.gapaiprestasi.id") return parsed.pathname.replace(/^\//, "") || null
  } catch {
    return null
  }

  return null
}
