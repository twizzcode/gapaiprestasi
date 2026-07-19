"use client"

import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <section className="max-w-md rounded-xl border bg-card p-6 text-center">
        <h1 className="text-xl font-semibold">Data program tidak dapat dimuat.</h1>
        <p className="mt-2 text-sm text-muted-foreground">Silakan coba kembali atau buka daftar lomba bergengsi.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={reset}>Coba Lagi</Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/lomba-bergengsi" />}>Kembali ke Daftar Lomba</Button>
        </div>
      </section>
    </div>
  )
}
