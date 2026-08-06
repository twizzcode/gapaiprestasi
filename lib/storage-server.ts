import "server-only"

import { r2FileUrl } from "@/lib/r2"
import { storageKeyFromFileUrl } from "@/lib/storage"

export function storageFileUrl(value?: string | null) {
  if (!value) return undefined
  if (value.startsWith("blob:")) return value

  const key = storageKeyFromFileUrl(value)
  if (key) return r2FileUrl(key)
  if (/^https?:\/\//.test(value)) return value

  return r2FileUrl(value)
}

export function storageFileUrls(values?: string[] | null) {
  return values?.map(storageFileUrl).filter((value): value is string => Boolean(value))
}
