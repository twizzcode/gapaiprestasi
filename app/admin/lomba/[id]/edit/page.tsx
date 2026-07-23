import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"

import { db } from "@/db"
import { competition } from "@/db/schema"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

async function updateCompetition(formData: FormData) {
  "use server"

  const id = String(formData.get("id"))
  const reviewStatus = formData.get("isPublished") === "on" ? "approved" : "pending"

  await db.update(competition)
    .set({
      name: String(formData.get("name") || ""),
      slug: String(formData.get("slug") || ""),
      type: String(formData.get("type") || ""),
      organizer: String(formData.get("organizer") || ""),
      description: String(formData.get("description") || ""),
      participant: String(formData.get("participant") || ""),
      fee: String(formData.get("fee") || ""),
      location: String(formData.get("location") || ""),
      deadline: String(formData.get("deadline") || ""),
      registrationUrl: String(formData.get("registrationUrl") || "") || null,
      reviewStatus,
      reviewedAt: reviewStatus === "approved" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(competition.id, id))

  revalidatePath("/lomba")
  redirect("/lomba")
}

export default async function EditCompetitionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [item] = await db.select().from(competition).where(eq(competition.id, id))

  if (!item) notFound()

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Edit Lomba</h1>
        <p className="mt-2 text-muted-foreground">Ubah data lomba dan status publish</p>
      </div>

      <Card className="p-6">
        <form action={updateCompetition} className="space-y-6">
          <input type="hidden" name="id" value={item.id} />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lomba</Label>
              <Input id="name" name="name" required defaultValue={item.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" required defaultValue={item.slug} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Kategori</Label>
              <Input id="type" name="type" required defaultValue={item.type} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organizer">Penyelenggara</Label>
              <Input id="organizer" name="organizer" required defaultValue={item.organizer} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="participant">Peserta</Label>
              <Input id="participant" name="participant" required defaultValue={item.participant} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fee">Biaya</Label>
              <Input id="fee" name="fee" required defaultValue={item.fee} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Lokasi</Label>
              <Input id="location" name="location" required defaultValue={item.location} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" name="deadline" required defaultValue={item.deadline} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="registrationUrl">Link Pendaftaran</Label>
              <Input id="registrationUrl" name="registrationUrl" type="url" defaultValue={item.registrationUrl ?? ""} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea id="description" name="description" required rows={4} defaultValue={item.description} />
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <input type="checkbox" id="isPublished" name="isPublished" defaultChecked={item.reviewStatus === "approved"} className="size-4" />
              <Label htmlFor="isPublished" className="cursor-pointer">Publish lomba</Label>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit">Simpan</Button>
            <Button type="button" variant="outline">
              <Link href="/lomba">Batal</Link>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
