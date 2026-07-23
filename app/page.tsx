"use client"

import Link from "next/link"
import { authClient } from "@/lib/auth-client"

export default function LandingPage() {
  const { data: session, isPending } = authClient.useSession()
  
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted">
      <div className="container mx-auto px-4 text-center">
        <h1 className="mb-6 text-5xl font-bold">Gerbang Prestasi</h1>
        <p className="mb-8 text-xl text-muted-foreground">
          Platform untuk lomba dan beasiswa Indonesia
        </p>
        {isPending ? (
          <p className="mb-4 text-sm text-muted-foreground">Mengecek session...</p>
        ) : session?.user ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Login sebagai: {session.user.email}
          </p>
        ) : (
          <p className="mb-4 text-sm text-muted-foreground">Belum login</p>
        )}
        <div className="flex gap-4 justify-center">
          <Link
            href="http://app.lvh.me:3000"
            className="rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90"
          >
            Masuk ke Aplikasi
          </Link>
          <Link
            href="#features"
            className="rounded-lg border border-input bg-background px-6 py-3 hover:bg-accent"
          >
            Pelajari Lebih Lanjut
          </Link>
        </div>
      </div>
    </div>
  )
}
