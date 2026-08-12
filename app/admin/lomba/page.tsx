import { DeleteObjectCommand } from "@aws-sdk/client-s3"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { r2, r2Bucket } from "@/lib/r2"
import { storageFileUrl, storageFileUrls } from "@/lib/storage-server"
import { storageKeyFromFileUrl } from "@/lib/storage"
import { count, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { CompetitionReviewDialog } from "@/components/competition/review-dialog"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { pageNumbers } from "@/lib/competition/utils"
import { requireAdmin } from "@/lib/auth-utils"
import { ApproveCompetitionButton, DeleteCompetitionButton, DownloadCompetitionImagesButton, UnpublishCompetitionButton } from "./delete-competition-button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const pageSize = 15
const statusTabs = [
  ["all", "Semua"],
  ["pending", "Belum publish"],
  ["approved", "Sudah publish"],
] as const
function revalidateCompetitionPages() {
  revalidatePath("/lomba")
  revalidatePath("/app/lomba")
  revalidatePath("/admin/lomba")
}

async function deleteCompetition(formData: FormData) {
  "use server"

  await requireAdmin()

  const id = String(formData.get("id"))
  const [item] = await db.select().from(competition).where(eq(competition.id, id))
  const urls = [item?.logoUrl, ...(item?.posterUrls ?? [])]
  const keys = Array.from(new Set(urls.map((url) => storageKeyFromFileUrl(url ?? null)).filter((key): key is string => Boolean(key))))

  await Promise.allSettled(keys.map((Key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key }))))

  await db.delete(competition).where(eq(competition.id, id))
  revalidateCompetitionPages()
}

async function approveCompetition(formData: FormData) {
  "use server"

  await requireAdmin()

  const id = String(formData.get("id"))
  await db.update(competition).set({ reviewStatus: "approved", reviewedAt: new Date(), updatedAt: new Date() }).where(eq(competition.id, id))
  revalidateCompetitionPages()
}

async function unpublishCompetition(formData: FormData) {
  "use server"

  await requireAdmin()

  const id = String(formData.get("id"))
  await db.update(competition).set({ reviewStatus: "pending", reviewedAt: null, updatedAt: new Date() }).where(eq(competition.id, id))
  revalidateCompetitionPages()
}

type Competition = typeof competition.$inferSelect

function AdminCompetitionRow({ comp }: { comp: Competition }) {
  const approveFormId = `approve-${comp.id}`
  const unpublishFormId = `unpublish-${comp.id}`
  const deleteFormId = `delete-${comp.id}`

  const previewCompetition = {
    ...comp,
    logoUrl: storageFileUrl(comp.logoUrl),
    posterUrls: storageFileUrls(comp.posterUrls),
  }
  const posterUrls = (comp.posterUrls ?? []).map((_, index) => `/api/admin/competitions/${comp.id}/posters/${index}`)

  return (
    <TableRow>
      <Dialog>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer font-medium hover:underline" />}>{comp.name}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{comp.type}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{comp.organizer}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{comp.deadline}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>
          <Badge variant={comp.reviewStatus === "approved" ? "default" : "secondary"}>{comp.reviewStatus}</Badge>
        </DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{comp.views}</DialogTrigger>
        <DialogTrigger nativeButton={false} render={<TableCell className="cursor-pointer" />}>{comp.likes}</DialogTrigger>
        <CompetitionReviewDialog competition={previewCompetition} />
      </Dialog>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <DownloadCompetitionImagesButton urls={posterUrls} name={comp.slug} />
          {comp.reviewStatus === "approved" ? (
            <form action={unpublishCompetition} id={unpublishFormId}>
              <input type="hidden" name="id" value={comp.id} />
              <UnpublishCompetitionButton formId={unpublishFormId} />
            </form>
          ) : (
            <form action={approveCompetition} id={approveFormId}>
              <input type="hidden" name="id" value={comp.id} />
              <ApproveCompetitionButton formId={approveFormId} />
            </form>
          )}
          <form action={deleteCompetition} id={deleteFormId}>
            <input type="hidden" name="id" value={comp.id} />
            <DeleteCompetitionButton formId={deleteFormId} />
          </form>
        </div>
      </TableCell>
    </TableRow>
  )
}

export default async function AdminCompetitionsPage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  const { page: pageParam, status: statusParam } = await searchParams
  const status = statusParam === "approved" || statusParam === "pending" ? statusParam : "all"
  const page = Math.max(1, Number(pageParam) || 1)
  const where = status === "all" ? undefined : eq(competition.reviewStatus, status)
  const [{ total }] = where
    ? await db.select({ total: count() }).from(competition).where(where)
    : await db.select({ total: count() }).from(competition)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const competitions = where
    ? await db.select().from(competition).where(where).orderBy(desc(competition.createdAt)).limit(pageSize).offset((currentPage - 1) * pageSize)
    : await db.select().from(competition).orderBy(desc(competition.createdAt)).limit(pageSize).offset((currentPage - 1) * pageSize)
  const visiblePages = pageNumbers(currentPage, totalPages)
  const pageHref = (pageNumber: number) => `/admin/lomba?page=${pageNumber}${status === "all" ? "" : `&status=${status}`}`

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Review Lomba</h1>
          <p className="mt-2 text-muted-foreground">
            Review submission lomba dari user
          </p>
        </div>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[status]} variant="outline">
          {statusTabs.map(([value, label]) => (
            <ToggleGroupItem key={value} nativeButton={false} render={<Link href={`/admin/lomba?page=1${value === "all" ? "" : `&status=${value}`}`} />} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Organizer</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Likes</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {competitions.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  Belum ada lomba
                </TableCell>
              </TableRow>
            )}
            {competitions.map((comp) => <AdminCompetitionRow comp={comp} key={comp.id} />)}
          </TableBody>
        </Table>
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <Link className={buttonVariants({ variant: "ghost", size: "default", className: "pl-1.5!" })} href={pageHref(Math.max(1, currentPage - 1))}>
              <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
              <span className="hidden sm:block">Sebelumnya</span>
            </Link>
          </PaginationItem>
          {visiblePages.map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <Link aria-current={pageNumber === currentPage ? "page" : undefined} className={buttonVariants({ variant: pageNumber === currentPage ? "outline" : "ghost", size: "icon" })} href={pageHref(pageNumber)}>
                {pageNumber}
              </Link>
            </PaginationItem>
          ))}
          <PaginationItem>
            <Link className={buttonVariants({ variant: "ghost", size: "default", className: "pr-1.5!" })} href={pageHref(Math.min(totalPages, currentPage + 1))}>
              <span className="hidden sm:block">Berikutnya</span>
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" />
            </Link>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
