import { DeleteObjectCommand } from "@aws-sdk/client-s3"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { count, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import Link from "next/link"

import { TrainingReviewDialog } from "@/components/training/review-dialog"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { db } from "@/db"
import { requireAdmin } from "@/lib/auth-utils"
import { training } from "@/db/schema"
import { pageNumbers } from "@/lib/competition/utils"
import { r2, r2Bucket } from "@/lib/r2"
import { storageKeyFromFileUrl } from "@/lib/storage"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { ApproveTrainingButton, DeleteTrainingButton, UnpublishTrainingButton } from "./training-action-buttons"

const pageSize = 15
const statusTabs = [["all", "Semua"], ["pending", "Belum publish"], ["approved", "Sudah publish"]] as const

function revalidateTrainingPages() {
  revalidatePath("/pelatihan")
  revalidatePath("/app/pelatihan")
  revalidatePath("/admin/pelatihan")
}

async function deleteTraining(formData: FormData) {
  "use server"

  await requireAdmin()
  const id = String(formData.get("id"))
  const [item] = await db.select().from(training).where(eq(training.id, id))
  const urls = [item?.logoUrl, ...(item?.posterUrls ?? [])]
  const keys = Array.from(new Set(urls.map((url) => storageKeyFromFileUrl(url ?? null)).filter((key): key is string => Boolean(key))))

  await Promise.allSettled(keys.map((Key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key }))))
  await db.delete(training).where(eq(training.id, id))
  revalidateTrainingPages()
}

async function approveTraining(formData: FormData) {
  "use server"

  await requireAdmin()
  const id = String(formData.get("id"))
  await db.update(training).set({ reviewStatus: "approved", reviewedAt: new Date(), updatedAt: new Date() }).where(eq(training.id, id))
  revalidateTrainingPages()
}

async function unpublishTraining(formData: FormData) {
  "use server"

  await requireAdmin()
  const id = String(formData.get("id"))
  await db.update(training).set({ reviewStatus: "pending", reviewedAt: null, updatedAt: new Date() }).where(eq(training.id, id))
  revalidateTrainingPages()
}

type Training = typeof training.$inferSelect

function AdminTrainingRow({ item }: { item: Training }) {
  const approveFormId = `approve-${item.id}`
  const unpublishFormId = `unpublish-${item.id}`
  const deleteFormId = `delete-${item.id}`
  const previewTraining = {
    ...item,
    image: storageFileUrl(item.posterUrls?.[0]),
    organizerImage: storageFileUrl(item.logoUrl),
    logoUrl: storageFileUrl(item.logoUrl),
    posterUrls: storageFileUrls(item.posterUrls),
    registrationUrl: item.registrationUrl ?? undefined,
    organizerAddress: item.organizerAddress ?? undefined,
    organizerDescription: item.organizerDescription ?? undefined,
    organizerInstagram: item.organizerInstagram ?? undefined,
    organizerTiktok: item.organizerTiktok ?? undefined,
    organizerWebsite: item.organizerWebsite ?? undefined,
    organizerWhatsapp: item.organizerWhatsapp ?? undefined,
    registrationWaves: item.registrationWaves ?? undefined,
    views: `${item.views}x`,
  }

  return (
    <TableRow>
      <Dialog>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer font-medium hover:underline" />}>{item.name}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{item.type}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{item.format}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{item.organizer}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{item.deadline}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}><Badge variant={item.reviewStatus === "approved" ? "default" : "secondary"}>{item.reviewStatus}</Badge></DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{item.views}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{item.likes}</DialogTrigger>
        <TrainingReviewDialog training={previewTraining} />
      </Dialog>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          {item.reviewStatus === "approved" ? (
            <form action={unpublishTraining} id={unpublishFormId}><input type="hidden" name="id" value={item.id} /><UnpublishTrainingButton formId={unpublishFormId} /></form>
          ) : (
            <form action={approveTraining} id={approveFormId}><input type="hidden" name="id" value={item.id} /><ApproveTrainingButton formId={approveFormId} /></form>
          )}
          <form action={deleteTraining} id={deleteFormId}><input type="hidden" name="id" value={item.id} /><DeleteTrainingButton formId={deleteFormId} /></form>
        </div>
      </TableCell>
    </TableRow>
  )
}

export default async function AdminTrainingsPage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  await requireAdmin()
  const { page: pageParam, status: statusParam } = await searchParams
  const status = statusParam === "approved" || statusParam === "pending" ? statusParam : "all"
  const page = Math.max(1, Number(pageParam) || 1)
  const where = status === "all" ? undefined : eq(training.reviewStatus, status)
  const [{ total }] = where ? await db.select({ total: count() }).from(training).where(where) : await db.select({ total: count() }).from(training)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const rows = where ? await db.select().from(training).where(where).orderBy(desc(training.createdAt)).limit(pageSize).offset((currentPage - 1) * pageSize) : await db.select().from(training).orderBy(desc(training.createdAt)).limit(pageSize).offset((currentPage - 1) * pageSize)
  const visiblePages = pageNumbers(currentPage, totalPages)
  const pageHref = (pageNumber: number) => `/admin/pelatihan?page=${pageNumber}${status === "all" ? "" : `&status=${status}`}`

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Review Pelatihan</h1>
          <p className="mt-2 text-muted-foreground">Review submission pelatihan dari user</p>
        </div>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[status]} variant="outline">
          {statusTabs.map(([value, label]) => <ToggleGroupItem key={value} nativeButton={false} render={<Link href={`/admin/pelatihan?page=1${value === "all" ? "" : `&status=${value}`}`} />} value={value}>{label}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Organizer</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Likes</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground">Belum ada pelatihan</TableCell></TableRow>}
            {rows.map((item) => <AdminTrainingRow item={item} key={item.id} />)}
          </TableBody>
        </Table>
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem><Link className={buttonVariants({ variant: "ghost", size: "default", className: "pl-1.5!" })} href={pageHref(Math.max(1, currentPage - 1))}><HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" /><span className="hidden sm:block">Sebelumnya</span></Link></PaginationItem>
          {visiblePages.map((pageNumber) => <PaginationItem key={pageNumber}><Link aria-current={pageNumber === currentPage ? "page" : undefined} className={buttonVariants({ variant: pageNumber === currentPage ? "outline" : "ghost", size: "icon" })} href={pageHref(pageNumber)}>{pageNumber}</Link></PaginationItem>)}
          <PaginationItem><Link className={buttonVariants({ variant: "ghost", size: "default", className: "pr-1.5!" })} href={pageHref(Math.min(totalPages, currentPage + 1))}><span className="hidden sm:block">Berikutnya</span><HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" /></Link></PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
