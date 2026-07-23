"use client"

import { Delete02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"

export function ApproveCompetitionButton() {
  return (
    <Button
      size="xs"
      type="submit"
      onClick={(event) => {
        if (!confirm("Publish lomba ini ke halaman user?")) event.preventDefault()
      }}
    >
      Approve
    </Button>
  )
}

export function DeleteCompetitionButton() {
  return (
    <Button
      size="icon-xs"
      variant="destructive"
      type="submit"
      aria-label="Hapus lomba"
      onClick={(event) => {
        if (!confirm("Hapus lomba ini? Data database dan file storage akan dihapus.")) event.preventDefault()
      }}
    >
      <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
    </Button>
  )
}
