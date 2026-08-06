import Link from "next/link"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { LandingFooter } from "@/components/landing-footer"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto min-h-screen max-w-6xl border-x border-border bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:3rem_3rem]">
        <div className="min-h-screen bg-background/75">
          <header className="fixed inset-x-0 top-0 z-50 mx-auto flex h-20 max-w-6xl items-center justify-between border-x border-b border-border bg-background/85 px-6 backdrop-blur sm:px-10">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              gapaiprestasi.id
            </Link>
            <nav className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/" className="text-foreground">
                Home
              </Link>
              <Link href="/tentang-kami" className="hover:text-foreground hover:underline hover:underline-offset-4">
                Tentang Kami
              </Link>
            </nav>
          </header>

          <section className="flex min-h-screen items-center border-b border-border px-6 py-28 sm:px-10">
            <div className="w-full">
              <div className="mb-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="bg-foreground px-2 py-1 text-xs font-medium text-background">Baru</span>
                <span>Temukan peluang lomba dan beasiswa terbaru untuk pelajar indonesia.</span>
              </div>
              <h1 className="w-full text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                Membangun generasi berprestasi untuk Indonesia yang lebih maju.
              </h1>
              <p className="mt-6 w-full text-base leading-7 text-muted-foreground sm:text-lg">
                Pusat informasi peluang dan fitur akademik untuk membantu pelajar Indonesia menemukan kesempatan, mengembangkan potensi, dan mempersiapkan masa depan.
              </p>
              <p className="mt-4 w-full text-base leading-7 text-muted-foreground sm:text-lg">
                Mulai perjalananmu bersama <strong className="font-semibold text-foreground">gapaiprestasi.id</strong> untuk pendidikan maju dan Indonesia melaju.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Dialog>
                  <DialogTrigger className="inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
                    Mulai sekarang
                    <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Coming Soon</DialogTitle>
                      <DialogDescription>Fitur sedang disiapkan. Tunggu update berikutnya.</DialogDescription>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>
                <Link
                  href="/tentang-kami"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium hover:underline hover:underline-offset-4"
                >
                  Tentang Kami
                </Link>
              </div>
            </div>
          </section>

          <LandingFooter />
        </div>
      </div>
    </main>
  )
}
