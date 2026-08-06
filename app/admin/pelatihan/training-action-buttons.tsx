"use client"

import { Delete02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function ApproveTrainingButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="xs" type="button" />}>Approve</DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Publish pelatihan?</DialogTitle>
          <DialogDescription>Pelatihan akan tampil di halaman user.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <Button form={formId} type="submit">Publish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UnpublishTrainingButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="xs" variant="outline" type="button" />}>Unpublish</DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Unpublish pelatihan?</DialogTitle>
          <DialogDescription>Pelatihan tidak akan tampil di halaman user.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <Button form={formId} type="submit">Unpublish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function DeleteTrainingButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="icon-xs" variant="destructive" type="button" aria-label="Hapus pelatihan" />}>
        <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
      </DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Hapus pelatihan?</DialogTitle>
          <DialogDescription>Data database dan file storage akan dihapus.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <Button form={formId} type="submit" variant="destructive">Hapus</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
