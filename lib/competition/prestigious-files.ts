export const prestigiousFilesPath = "/api/admin/prestigious-competitions/files"

export function prestigiousFileDeletePath(key: string) {
  return `${prestigiousFilesPath}?key=${encodeURIComponent(key)}`
}
