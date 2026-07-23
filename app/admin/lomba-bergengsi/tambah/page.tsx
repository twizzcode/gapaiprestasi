"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function AddPrestigiousPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      category: formData.get("category"),
      participant: formData.get("participant"),
      organizer: formData.get("organizer"),
      requirement: formData.get("requirement"),
      deadline: formData.get("deadline"),
      status: formData.get("status"),
      isPublished: formData.get("isPublished") === "on",
    }

    try {
      const response = await fetch("/api/admin/prestigious-competitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to create competition")

      router.push("/lomba-bergengsi")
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
        <h1 className="text-3xl font-semibold tracking-tight">Tambah Lomba Bergengsi</h1>
        <p className="mt-2 text-muted-foreground">Tambahkan lomba bergengsi baru</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Program</Label>
              <Input id="name" name="name" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" required placeholder="osn-nasional" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Input id="category" name="category" required placeholder="Sains, Seni, Teknologi" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="participant">Peserta</Label>
              <Input id="participant" name="participant" required placeholder="Individu, Kelompok, Organisasi" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organizer">Penyelenggara</Label>
              <Input id="organizer" name="organizer" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirement">Persyaratan Khusus</Label>
              <Input id="requirement" name="requirement" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" name="deadline" required placeholder="30 Juni 2026" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Input id="status" name="status" required placeholder="Dibuka, Tutup, Extend" />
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
