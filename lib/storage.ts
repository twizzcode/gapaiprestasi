export function storageKeyFromFileUrl(url?: string | null) {
  if (!url) return null

  const [path, query = ""] = url.split("?")
  const key = new URLSearchParams(query).get("key")

  return path === "/api/files" && key ? key : null
}
