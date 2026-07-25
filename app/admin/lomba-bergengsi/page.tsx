import { DeleteObjectCommand } from "@aws-sdk/client-s3"
import { eq } from "drizzle-orm"
import { FavouriteIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { revalidatePath } from "next/cache"

import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getPrestigiousCompetitionRows, rowToCompetitionProgram } from "@/lib/prestigious-competition-db"
import { r2, r2Bucket } from "@/lib/r2"
import { DeleteCompetitionButton } from "../lomba/delete-competition-button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function getStatusClassName(status: string) {
  if (status === "Dibuka") return "bg-emerald-500/10 text-emerald-600"
  if (status === "Tutup") return "bg-red-500/10 text-red-600"
  return "bg-yellow-500/10 text-yellow-600"
}

function keyFromFileUrl(url?: string | null) {
  if (!url) return null
  const [path, query = ""] = url.split("?")
  const key = new URLSearchParams(query).get("key")

  if (path === "/api/files" && key) return key
  return null
}

async function deletePrestigiousCompetition(formData: FormData) {
  "use server"

  const id = String(formData.get("id") ?? "")
  const [row] = await db.select().from(prestigiousCompetition).where(eq(prestigiousCompetition.id, id))
  if (!row) return

  const program = rowToCompetitionProgram(row)
  const keys = new Set<string>()
  const logoKey = program.logoStorageKey ?? keyFromFileUrl(row.logoUrl)
  if (logoKey) keys.add(logoKey)
  for (const year of program.years) {
    for (const document of year.documents) {
      if ("storageKey" in document && typeof document.storageKey === "string") keys.add(document.storageKey)
    }
  }

  await Promise.all(Array.from(keys).map((key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key: key }))))
  await db.delete(prestigiousCompetition).where(eq(prestigiousCompetition.id, id))

  revalidatePath("/lomba-bergengsi")
  revalidatePath("/admin/lomba-bergengsi")
}

async function createBlankPrestigiousCompetition() {
  "use server"

  const id = crypto.randomUUID()
  const slug = `lomba-baru-${id.slice(0, 8)}`
  const year = new Date().getFullYear()
  const now = new Date()
  const blankYear = {
    year,
    status: "open",
    summary: "",
    description: "",
    registrationMethod: "direct",
    eligibility: {
      summary: "",
      participantFormat: "Mahasiswa",
      additionalRequirements: [],
    },
    timeline: [],
    schemes: [],
    documents: [],
    links: [],
  }

  await db.insert(prestigiousCompetition).values({
    id,
    name: "Lomba Baru",
    slug,
    category: "",
    participant: "Mahasiswa",
    organizer: "",
    requirement: "",
    deadline: "",
    status: "open",
    logoUrl: null,
    payload: {
      shortName: "Lomba Baru",
      description: "",
      level: "Nasional",
      category: [],
      activeYear: year,
      availableYears: [year],
      status: "open",
      officialWebsite: "",
      registrationUrl: "",
      years: [blankYear],
      badges: [],
    },
    stars: 0,
    isPublished: true,
    createdAt: now,
    updatedAt: now,
  })

  revalidatePath("/lomba-bergengsi")
  revalidatePath("/admin/lomba-bergengsi")
}

export default async function AdminPrestigiousPage() {
  const competitions = (await getPrestigiousCompetitionRows()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map((row) => {
    const program = rowToCompetitionProgram(row)
    const year = program.years.find((item) => item.year === program.activeYear) ?? program.years[0]

    return {
      ...row,
      category: program.category.join(", "),
      participant: year.eligibility.participantFormat,
      organizer: program.organizer.name,
      requirement: year.eligibility.summary,
      deadline: year.nearestDeadline?.date ?? row.deadline,
      status: year.status,
    }
  })

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Kelola Lomba Bergengsi</h1>
          <p className="mt-2 text-muted-foreground">
            Daftar lomba bergengsi tingkat nasional dan internasional
          </p>
        </div>
        <form action={createBlankPrestigiousCompetition}>
          <Button type="submit">Tambah Lomba</Button>
        </form>
      </div>

      <div className="rounded-xl border bg-card">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[7.5rem] border-r text-center">Logo</TableHead>
              <TableHead className="w-44 border-r text-center">Nama Program</TableHead>
              <TableHead className="w-28 border-r text-center">Kategori</TableHead>
              <TableHead className="w-28 border-r text-center">Peserta</TableHead>
              <TableHead className="w-36 border-r text-center">Penyelenggara</TableHead>
              <TableHead className="border-r text-center">Informasi Tambahan</TableHead>
              <TableHead className="w-32 border-r text-center">Deadline</TableHead>
              <TableHead className="w-28 border-r text-center">Status</TableHead>
              <TableHead className="w-24 border-r text-center">Star</TableHead>
              <TableHead className="w-24 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {competitions.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-muted-foreground">
                  Belum ada lomba bergengsi
                </TableCell>
              </TableRow>
            )}
            {competitions.map((comp) => {
              const deleteFormId = `delete-prestigious-${comp.id}`

              return (
                <TableRow key={comp.id} className="align-top hover:bg-muted/50">
                  <TableCell className="border-r p-0">
                    <div className="flex h-full justify-center px-3 py-3">
                      <div className={`h-14 w-20 shrink-0 bg-contain bg-center bg-no-repeat ${comp.logoUrl ? "" : "rounded-lg bg-muted"}`} style={comp.logoUrl ? { backgroundImage: `url(${comp.logoUrl})` } : undefined} />
                    </div>
                  </TableCell>
                  <TableCell className="border-r p-0 font-medium">
                    <Link className="block h-full whitespace-normal break-words px-3 py-3 leading-5 hover:underline hover:underline-offset-4" href={`/lomba-bergengsi/${comp.slug}`}>
                      {comp.name}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r px-3 py-3 whitespace-normal break-words leading-5">{comp.category}</TableCell>
                  <TableCell className="border-r px-3 py-3 whitespace-normal break-words leading-5">{comp.participant}</TableCell>
                  <TableCell className="border-r px-3 py-3 whitespace-normal break-words leading-5">{comp.organizer}</TableCell>
                  <TableCell className="border-r px-3 py-3 whitespace-normal break-words leading-5">{comp.requirement}</TableCell>
                  <TableCell className="border-r px-3 py-3 whitespace-normal break-words leading-5">{comp.deadline}</TableCell>
                  <TableCell className="border-r px-3 py-3 text-center">
                    <Badge className={getStatusClassName(comp.status)} variant="secondary">
                      {comp.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="border-r px-3 py-3 whitespace-normal break-words leading-5">
                    <div className="flex items-center justify-center gap-2 text-sm font-medium">
                      <HugeiconsIcon icon={FavouriteIcon} strokeWidth={2} className="size-4 text-yellow-500" />
                      {comp.stars}
                    </div>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <div className="flex justify-center gap-2">
                      <Button nativeButton={false} render={<Link href={`/lomba-bergengsi/${comp.slug}`} />} size="icon-xs" variant="outline" aria-label="Edit lomba">
                        <HugeiconsIcon icon={PencilEdit02Icon} className="size-3.5" />
                      </Button>
                      <form action={deletePrestigiousCompetition} id={deleteFormId}>
                        <input type="hidden" name="id" value={comp.id} />
                        <DeleteCompetitionButton formId={deleteFormId} />
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
