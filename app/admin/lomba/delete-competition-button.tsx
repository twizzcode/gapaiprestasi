"use client"

import { Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export function ApproveCompetitionButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="xs" type="button" />}>
        Approve
      </DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Publish lomba?</DialogTitle>
          <DialogDescription>Lomba akan tampil di halaman user.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <Button form={formId} type="submit">Publish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UnpublishCompetitionButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="xs" variant="outline" type="button" />}>
        Unpublish
      </DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Unpublish lomba?</DialogTitle>
          <DialogDescription>Lomba tidak akan tampil di halaman user.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <Button form={formId} type="submit">Unpublish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function DownloadCompetitionImagesButton({ urls, name }: { urls: string[]; name: string }) {
  const downloadImages = () => {
    urls.forEach((url, index) => {
      const link = document.createElement("a")
      link.href = url
      link.download = `${name}-poster-${index + 1}`
      document.body.append(link)
      link.click()
      link.remove()
    })
  }

  return (
    <Button aria-label="Download semua gambar" disabled={urls.length === 0} size="icon-xs" type="button" variant="outline" onClick={downloadImages}>
      <HugeiconsIcon icon={Download01Icon} className="size-3.5" />
    </Button>
  )
}

export function DeleteCompetitionButton({ formId }: { formId: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="icon-xs" variant="destructive" type="button" aria-label="Hapus lomba" />}>
        <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
      </DialogTrigger>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Hapus lomba?</DialogTitle>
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
