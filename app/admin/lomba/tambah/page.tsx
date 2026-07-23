"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function AddCompetitionPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      type: formData.get("type"),
      organizer: formData.get("organizer"),
      description: formData.get("description"),
      participant: formData.get("participant"),
      fee: formData.get("fee"),
      location: formData.get("location"),
      deadline: formData.get("deadline"),
      registrationUrl: formData.get("registrationUrl"),
      isPublished: formData.get("isPublished") === "on",
    }

    try {
      const response = await fetch("/api/admin/competitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to create competition")

      router.push("/lomba")
      router.refresh()
    } catch {
      alert("Gagal menambahkan lomba")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Tambah Lomba</h1>
        <p className="mt-2 text-muted-foreground">Tambahkan lomba baru ke database</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lomba</Label>
              <Input id="name" name="name" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" required placeholder="nama-lomba-2026" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Kategori</Label>
              <Input id="type" name="type" required placeholder="Business Plan, KTI, dll" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organizer">Penyelenggara</Label>
              <Input id="organizer" name="organizer" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="participant">Peserta</Label>
              <Input id="participant" name="participant" required placeholder="Mahasiswa, SMA, dll" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fee">Biaya</Label>
              <Input id="fee" name="fee" required placeholder="Rp 0 atau Rp 50.000" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Lokasi</Label>
              <Input id="location" name="location" required placeholder="Online, Offline, atau Online & Offline" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" name="deadline" required placeholder="1 Jul - 31 Agu 2026" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="registrationUrl">Link Pendaftaran</Label>
              <Input id="registrationUrl" name="registrationUrl" type="url" placeholder="https://..." />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea id="description" name="description" required rows={4} />
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <input type="checkbox" id="isPublished" name="isPublished" defaultChecked className="size-4" />
              <Label htmlFor="isPublished" className="cursor-pointer">Publish lomba</Label>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Batal
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
