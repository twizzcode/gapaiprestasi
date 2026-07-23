"use client"

import { useEffect } from "react"

import { Button } from "@/components/ui/button"

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="max-w-md rounded-xl border bg-card p-6 text-center text-card-foreground">
        <h1 className="text-2xl font-semibold tracking-tight">Lomba gagal dimuat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terjadi error saat memuat daftar lomba. Coba ulangi lagi.
        </p>
        <Button className="mt-6" onClick={unstable_retry}>
          Coba Lagi
        </Button>
      </div>
    </div>
  )
}
