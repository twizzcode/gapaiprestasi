import { eq } from "drizzle-orm"
import { ArrowLeft01Icon, ArrowRight01Icon, SearchIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { revalidatePath } from "next/cache"

import { AdminScholarshipTable } from "@/components/scholarship/admin/table"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { db } from "@/db"
import { scholarship } from "@/db/schema"
import { pageNumbers } from "@/lib/competition/utils"
import { createBlankScholarshipValues, rowToScholarship } from "@/lib/scholarship-db"
import { requireAdmin } from "@/lib/auth-utils"
import { CreateScholarshipButton } from "./create-scholarship-button"
import { DeleteScholarshipButton } from "./delete-scholarship-button"

const pageSize = 15

const statusOptions = [
  ["all", "Semua"],
  ["Terbuka", "Terbuka"],
  ["Ditutup", "Ditutup"],
] as const
const typeOptions = [
  ["all", "Semua"],
  ["Full", "Full"],
  ["Sebagian", "Sebagian"],
  ["Mentoring", "Mentoring"],
] as const

async function createBlankScholarship() {
  "use server"

  await requireAdmin()

  await db.insert(scholarship).values(createBlankScholarshipValues())

  revalidatePath("/beasiswa")
  revalidatePath("/admin/beasiswa")
}

async function deleteScholarship(formData: FormData) {
  "use server"

  await requireAdmin()

  const slug = String(formData.get("slug") ?? "")
  if (!slug) return

  await db.delete(scholarship).where(eq(scholarship.slug, slug))

  revalidatePath("/beasiswa")
  revalidatePath("/admin/beasiswa")
}

function pageHref(query: string, status: string, type: string, page = 1) {
  const params = new URLSearchParams()

  if (query) params.set("q", query)
  if (status !== "all") params.set("status", status)
  if (type !== "all") params.set("type", type)
  if (page > 1) params.set("page", String(page))

  const search = params.toString()
  return search ? `/admin/beasiswa?${search}` : "/admin/beasiswa"
}

export default async function AdminScholarshipPage({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[]; status?: string | string[]; type?: string | string[] }> }) {
  const params = await searchParams
  const query = String(Array.isArray(params.q) ? params.q[0] : params.q ?? "").trim()
  const statusParam = String(Array.isArray(params.status) ? params.status[0] : params.status ?? "all")
  const typeParam = String(Array.isArray(params.type) ? params.type[0] : params.type ?? "all")
  const status = statusOptions.some(([value]) => value === statusParam) ? statusParam : "all"
  const type = typeOptions.some(([value]) => value === typeParam) ? typeParam : "all"
  const normalizedQuery = query.toLowerCase()
  const requestedPage = Number(Array.isArray(params.page) ? params.page[0] : params.page)
  const scholarships = (await db.select().from(scholarship)).map(rowToScholarship)
  const rows = scholarships.filter((scholarship) => {
    const matchesQuery = !normalizedQuery || [scholarship.title, scholarship.organizer, scholarship.deadline].some((value) => value.toLowerCase().includes(normalizedQuery))
    const matchesStatus = status === "all" || scholarship.status === status
    const matchesType = type === "all" || scholarship.type === type

    return matchesQuery && matchesStatus && matchesType
  })
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const currentPage = Number.isInteger(requestedPage) ? Math.min(Math.max(requestedPage, 1), totalPages) : 1
  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const visiblePages = pageNumbers(currentPage, totalPages)

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Kelola Beasiswa</h1>
          <p className="mt-2 text-muted-foreground">Kelola data beasiswa, instansi, dokumen, dan timeline</p>
        </div>
        <CreateScholarshipButton action={createBlankScholarship} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="relative w-full max-w-md" action="/admin/beasiswa">
          <Input name="q" defaultValue={query} placeholder="Cari beasiswa..." className="pl-8" aria-label="Cari beasiswa" />
          <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          {type !== "all" && <input type="hidden" name="type" value={type} />}
        </form>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[status]} variant="outline">
          {statusOptions.map(([value, label]) => (
            <ToggleGroupItem key={value} nativeButton={false} render={<Link href={pageHref(query, value, type)} />} value={value}>{label}</ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[type]} variant="outline">
          {typeOptions.map(([value, label]) => (
            <ToggleGroupItem key={value} nativeButton={false} render={<Link href={pageHref(query, status, value)} />} value={value}>{label}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <AdminScholarshipTable scholarships={pageRows} renderActions={(scholarship) => {
        const formId = `delete-scholarship-${scholarship.slug}`

        return (
          <>
            <form id={formId} action={deleteScholarship}>
              <input type="hidden" name="slug" value={scholarship.slug} />
            </form>
            <DeleteScholarshipButton formId={formId} />
          </>
        )
      }} />

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <Link className={buttonVariants({ variant: "ghost", size: "default", className: "pl-1.5!" })} href={pageHref(query, status, type, Math.max(1, currentPage - 1))}>
              <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
              <span className="hidden sm:block">Sebelumnya</span>
            </Link>
          </PaginationItem>
          {visiblePages.map((pageNumber) => (
            <PaginationItem key={pageNumber}>
              <Link aria-current={pageNumber === currentPage ? "page" : undefined} className={buttonVariants({ variant: pageNumber === currentPage ? "outline" : "ghost", size: "icon" })} href={pageHref(query, status, type, pageNumber)}>
                {pageNumber}
              </Link>
            </PaginationItem>
          ))}
          <PaginationItem>
            <Link className={buttonVariants({ variant: "ghost", size: "default", className: "pr-1.5!" })} href={pageHref(query, status, type, Math.min(totalPages, currentPage + 1))}>
              <span className="hidden sm:block">Berikutnya</span>
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" />
            </Link>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
