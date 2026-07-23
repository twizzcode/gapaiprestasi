import { DeleteObjectCommand } from "@aws-sdk/client-s3"
import { Edit02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { competition } from "@/db/schema"
import { r2, r2Bucket } from "@/lib/r2"
import { desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ApproveCompetitionButton, DeleteCompetitionButton } from "./delete-competition-button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

async function editCompetition(formData: FormData) {
  "use server"

  redirect(`/lomba/${String(formData.get("id"))}/edit`)
}

function storageKey(value: string | null) {
  if (!value?.startsWith("/api/files?")) return null
  return new URLSearchParams(value.split("?")[1]).get("key")
}

async function deleteCompetition(formData: FormData) {
  "use server"

  const id = String(formData.get("id"))
  const [item] = await db.select().from(competition).where(eq(competition.id, id))
  const keys = [storageKey(item?.logoUrl ?? null), storageKey(item?.posterUrl ?? null)].filter((key): key is string => Boolean(key))

  await Promise.all(keys.map((Key) => r2.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key }))))

  await db.delete(competition).where(eq(competition.id, id))
  revalidatePath("/lomba")
}

async function approveCompetition(formData: FormData) {
  "use server"

  const id = String(formData.get("id"))
  await db.update(competition).set({ reviewStatus: "approved", reviewedAt: new Date(), updatedAt: new Date() }).where(eq(competition.id, id))
  revalidatePath("/lomba")
}

async function unpublishCompetition(formData: FormData) {
  "use server"

  const id = String(formData.get("id"))
  await db.update(competition).set({ reviewStatus: "pending", reviewedAt: null, updatedAt: new Date() }).where(eq(competition.id, id))
  revalidatePath("/lomba")
}

export default async function AdminCompetitionsPage() {
  const competitions = await db.select().from(competition).orderBy(desc(competition.createdAt))

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Review Lomba</h1>
          <p className="mt-2 text-muted-foreground">
            Review submission lomba dari user
          </p>
        </div>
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
            {competitions.map((comp) => (
              <TableRow key={comp.id}>
                <TableCell className="font-medium">{comp.name}</TableCell>
                <TableCell>{comp.type}</TableCell>
                <TableCell>{comp.organizer}</TableCell>
                <TableCell>{comp.deadline}</TableCell>
                <TableCell>
                  <Badge variant={comp.reviewStatus === "approved" ? "default" : "secondary"}>
                    {comp.reviewStatus}
                  </Badge>
                </TableCell>
                <TableCell>{comp.views}</TableCell>
                <TableCell>{comp.likes}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <form action={editCompetition}>
                      <input type="hidden" name="id" value={comp.id} />
                      <Button size="icon-xs" variant="outline" type="submit" aria-label="Edit lomba">
                        <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                      </Button>
                    </form>
                    {comp.reviewStatus === "approved" ? (
                      <form action={unpublishCompetition}>
                        <input type="hidden" name="id" value={comp.id} />
                        <Button size="xs" variant="outline" type="submit">
                          Unpublish
                        </Button>
                      </form>
                    ) : (
                      <form action={approveCompetition}>
                        <input type="hidden" name="id" value={comp.id} />
                        <ApproveCompetitionButton />
                      </form>
                    )}
                    <form action={deleteCompetition}>
                      <input type="hidden" name="id" value={comp.id} />
                      <DeleteCompetitionButton />
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
