import { DeleteObjectCommand } from "@aws-sdk/client-s3"
import { eq } from "drizzle-orm"
import { PencilEdit02Icon, SearchIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"
import { PrestigiousCompetitionTable } from "@/components/competition/prestigious/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PrestigiousPagination } from "@/components/competition/prestigious/pagination"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { createBlankPrestigiousCompetitionValues, getPrestigiousCompetitionAdminPage, rowToCompetitionProgram, rowToPrestigiousTableRow, type PrestigiousPublishedFilter } from "@/lib/prestigious-competition-db"
import { r2, r2Bucket } from "@/lib/r2"
import { requireAdmin } from "@/lib/auth-utils"
import { DeleteCompetitionButton } from "../lomba/delete-competition-button"
import { CreatePrestigiousCompetitionButton } from "./create-prestigious-competition-button"

const pageSize = 15
const statusOptions = [
  ["all", "Semua"],
  ["open", "Dibuka"],
  ["ongoing", "Berlangsung"],
  ["finished", "Selesai"],
] as const
const publishOptions = [
  ["all", "Semua"],
  ["published", "Published"],
  ["draft", "Draft"],
] as const

function pageHref(page: number, query: string, status: string, published: string) {
  const params = new URLSearchParams()

  if (page > 1) params.set("page", String(page))
  if (query) params.set("q", query)
  if (status !== "all") params.set("status", status)
  if (published !== "all") params.set("published", published)

  const search = params.toString()
  return search ? `/admin/lomba-bergengsi?${search}` : "/admin/lomba-bergengsi"
}

async function deletePrestigiousCompetition(formData: FormData) {
  "use server"

  await requireAdmin()

  const id = String(formData.get("id") ?? "")
  const [row] = await db.select().from(prestigiousCompetition).where(eq(prestigiousCompetition.id, id))
  if (!row) return

  const program = rowToCompetitionProgram(row)
  const keys = new Set<string>()
  if (program.logoStorageKey) keys.add(program.logoStorageKey)
  for (const year of program.years) {
    if (year.logoStorageKey) keys.add(year.logoStorageKey)
    for (const document of year.documents) {
      if ("storageKey" in document && typeof document.storageKey === "string") keys.add(document.storageKey)
    }
  }

  await Promise.allSettled(Array.from(keys).map((Key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key }))))
  await db.delete(prestigiousCompetition).where(eq(prestigiousCompetition.id, id))

  revalidatePath("/lomba-bergengsi")
  revalidatePath("/admin/lomba-bergengsi")
}

async function createBlankPrestigiousCompetition() {
  "use server"

  await requireAdmin()

  await db.insert(prestigiousCompetition).values(createBlankPrestigiousCompetitionValues())

  revalidatePath("/lomba-bergengsi")
  revalidatePath("/admin/lomba-bergengsi")
}

export default async function AdminPrestigiousPage({ searchParams }: { searchParams: Promise<{ page?: string | string[]; q?: string | string[]; status?: string | string[]; published?: string | string[] }> }) {
  const params = await searchParams
  const query = String(Array.isArray(params.q) ? params.q[0] : params.q ?? "").trim()
  const statusParam = String(Array.isArray(params.status) ? params.status[0] : params.status ?? "all")
  const publishedParam = String(Array.isArray(params.published) ? params.published[0] : params.published ?? "all")
  const status = statusOptions.some(([value]) => value === statusParam) ? statusParam : "all"
  const published = (publishOptions.some(([value]) => value === publishedParam) ? publishedParam : "all") as PrestigiousPublishedFilter
  const requestedPage = Math.max(1, Number(Array.isArray(params.page) ? params.page[0] : params.page) || 1)
  const { rows: dbRows, total, page } = await getPrestigiousCompetitionAdminPage({ page: requestedPage, pageSize, query, status, published })
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (requestedPage !== page) redirect(pageHref(page, query, status, published))
  const rows = dbRows.map(rowToPrestigiousTableRow)

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Kelola Lomba Bergengsi</h1>
          <p className="mt-2 text-muted-foreground">
            Daftar lomba bergengsi tingkat nasional dan internasional
          </p>
        </div>
        <CreatePrestigiousCompetitionButton action={createBlankPrestigiousCompetition} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="relative w-full max-w-md" action="/admin/lomba-bergengsi">
          <Input name="q" defaultValue={query} placeholder="Cari lomba bergengsi..." className="pl-8" aria-label="Cari lomba bergengsi" />
          <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          {published !== "all" && <input type="hidden" name="published" value={published} />}
        </form>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[status]} variant="outline">
          {statusOptions.map(([value, label]) => (
            <ToggleGroupItem key={value} nativeButton={false} render={<Link href={pageHref(1, query, value, published)} />} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup multiple={false} size="sm" spacing={0} value={[published]} variant="outline">
          {publishOptions.map(([value, label]) => (
            <ToggleGroupItem key={value} nativeButton={false} render={<Link href={pageHref(1, query, status, value)} />} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <PrestigiousCompetitionTable
        rows={rows}
        emptyText="Belum ada lomba bergengsi"
        linked
        action={(row) => {
          const deleteFormId = `delete-prestigious-${row.id}`

          return (
            <div className="flex justify-center gap-2">
              <Button nativeButton={false} render={<Link href={`/admin/lomba-bergengsi/${row.slug}`} />} size="icon-xs" variant="outline" aria-label="Edit lomba">
                <HugeiconsIcon icon={PencilEdit02Icon} className="size-3.5" />
              </Button>
              <form action={deletePrestigiousCompetition} id={deleteFormId}>
                <input type="hidden" name="id" value={row.id} />
                <DeleteCompetitionButton formId={deleteFormId} />
              </form>
            </div>
          )
        }}
      />

      <PrestigiousPagination page={page} totalPages={totalPages} href={(pageNumber) => pageHref(pageNumber, query, status, published)} />
    </div>
  )
}
