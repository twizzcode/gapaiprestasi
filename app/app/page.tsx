import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

import { socialLinks } from "@/data/site-content"

export const iframeHeight = "800px"

export const description = "Halaman beranda aplikasi Gapai Prestasi."

export default function Page() {
  return (
    <div className="flex min-h-[calc(100svh-var(--header-height))] flex-1 flex-col items-center px-4 py-12 text-center md:px-8">
      <main className="flex flex-1 flex-col items-center justify-center gap-12">
        <section className="mx-auto flex max-w-3xl flex-col items-center gap-6">
          <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">Selamat Datang</h1>
          <p className="max-w-2xl text-lg text-muted-foreground md:text-xl">
            Temukan peluang beasiswa, lomba, dan komunitas yang membantu kamu bertumbuh menuju prestasi berikutnya.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/beasiswa" className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/80">Dapatkan Beasiswa</Link>
            <Link href="/lomba" className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium hover:bg-muted">Menangkan Perlombaan</Link>
          </div>
        </section>

        <section className="flex flex-col items-center gap-4">
          <p className="text-sm font-medium text-muted-foreground">Join our communities</p>
          <div className="flex flex-wrap justify-center gap-3">
            {socialLinks.map((community) => (
              <a key={community.name} href={community.href} className="flex size-12 items-center justify-center rounded-full border bg-card hover:bg-muted" aria-label={community.name}>
                <HugeiconsIcon icon={community.icon} strokeWidth={2} className="size-5" />
              </a>
            ))}
          </div>
        </section>
      </main>

      <p className="max-w-xl text-xs text-muted-foreground">
        Dengan menggunakan Gapai Prestasi, kamu menyetujui Kebijakan Privasi dan Ketentuan Layanan kami.
      </p>
    </div>
  )
}
