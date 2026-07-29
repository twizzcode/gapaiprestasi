"use client"

import { Delete02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function DeleteScholarshipButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="icon-xs" variant="destructive" type="button" aria-label="Hapus beasiswa" />}>
        <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
      </DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Hapus beasiswa?</DialogTitle>
          <DialogDescription>Data beasiswa akan dihapus dari database.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <Button form={formId} type="submit" variant="destructive">Hapus</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
