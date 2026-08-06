import Link from "next/link"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { LandingFooter } from "@/components/landing-footer"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const goals = [
  {
    title: "Temukan Peluang",
    description: "Jelajahi informasi lomba, beasiswa, magang, seminar, dan berbagai program lainnya.",
  },
  {
    title: "Persiapkan Langkah",
    description: "Pantau deadline dan gunakan fitur akademik untuk mempersiapkan setiap kesempatan.",
  },
  {
    title: "Gapai Prestasi",
    description: "Kembangkan kemampuan, tambah pengalaman, dan mulai memberikan dampak positif.",
  },
]

export default function AboutUsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto min-h-screen max-w-6xl border-x border-border bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:3rem_3rem]">
        <div className="min-h-screen bg-background/75">
          <header className="fixed inset-x-0 top-0 z-50 mx-auto flex h-20 max-w-6xl items-center justify-between border-x border-b border-border bg-background/85 px-6 backdrop-blur sm:px-10">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              gapaiprestasi.id
            </Link>
            <nav className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground hover:underline hover:underline-offset-4">
                Home
              </Link>
              <Link href="/tentang-kami" className="text-foreground">
                Tentang Kami
              </Link>
            </nav>
          </header>

          <section className="border-b border-border px-6 pb-20 pt-36 sm:px-10">
            <div className="max-w-4xl">
              <p className="mb-6 text-sm font-medium text-muted-foreground">Tentang Gapai Prestasi</p>
              <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                Gapai Prestasi adalah platform pusat informasi peluang dan fitur akademik.
              </h1>
              <p className="mt-6 text-base leading-7 text-muted-foreground sm:text-lg">
                Gapai Prestasi adalah platform pusat informasi peluang dan fitur akademik untuk membantu pelajar serta mahasiswa menemukan kesempatan, mengembangkan potensi, dan mempersiapkan langkah terbaik menuju prestasi.
              </p>
            </div>
          </section>

          <section className="grid border-b border-border sm:grid-cols-[16rem_1fr]">
            <div className="border-b border-border px-6 py-10 sm:border-r sm:border-b-0 sm:px-10">
              <p className="text-sm text-muted-foreground">Cerita Singkat</p>
            </div>
            <div className="px-6 py-10 sm:px-10">
              <h2 className="text-2xl font-semibold tracking-tight">Dari Informasi Menjadi Prestasi</h2>
              <div className="mt-6 space-y-4 text-base leading-7 text-muted-foreground">
                <p>
                  Banyak peluang akademik seperti lomba, beasiswa, magang, seminar, dan program pengembangan diri tersebar di berbagai platform. Hal tersebut sering membuat informasi sulit ditemukan atau bahkan terlewatkan.
                </p>
                <p>
                  <strong className="font-semibold text-foreground">gapaiprestasi.id</strong> hadir untuk mengumpulkan berbagai peluang tersebut dalam satu ruang yang lebih mudah dicari, dipahami, dan dipantau.
                </p>
              </div>
            </div>
          </section>

          <section className="border-b border-border px-6 py-12 sm:px-10">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm text-muted-foreground">Tujuan Kami</p>
              <h2 className="text-3xl font-semibold tracking-tight">Membuka Lebih Banyak Peluang</h2>
              <p className="mt-6 text-base leading-7 text-muted-foreground">
                Kami ingin membantu pelajar dan mahasiswa mendapatkan akses informasi yang lebih mudah, terstruktur, dan relevan. Tidak hanya sebagai pusat informasi, Gapai Prestasi juga menghadirkan berbagai fitur akademik untuk mendukung proses belajar, perencanaan, dan pengembangan diri.
              </p>
            </div>
            <div className="mt-10 grid border border-border sm:grid-cols-3">
              {goals.map((goal, index) => (
                <div key={goal.title} className="border-b border-border p-6 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
                  <span className="text-sm text-muted-foreground">0{index + 1}</span>
                  <h3 className="mt-6 text-lg font-semibold">{goal.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{goal.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-b border-border px-6 py-12 sm:px-10">
            <p className="mb-4 text-sm text-muted-foreground">Visi Singkat</p>
            <h2 className="text-3xl font-semibold tracking-tight">Untuk Pendidikan Indonesia yang Lebih Maju</h2>
            <div className="mt-6 max-w-4xl space-y-4 text-base leading-7 text-muted-foreground">
              <p>
                Kami percaya bahwa setiap pelajar dan mahasiswa memiliki potensi untuk bertumbuh dan berprestasi ketika mendapatkan akses terhadap peluang yang tepat.
              </p>
              <p>
                Melalui <strong className="font-semibold text-foreground">gapaiprestasi.id</strong>, kami berharap dapat ikut membangun generasi berprestasi untuk pendidikan maju dan Indonesia melaju.
              </p>
            </div>
          </section>

          <section className="border-b border-border px-6 py-16 sm:px-10">
            <h2 className="text-3xl font-semibold tracking-tight">Mulai Perjalananmu</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              Temukan kesempatan yang sesuai dengan minat dan tujuanmu. Karena setiap prestasi besar selalu dimulai dari satu langkah kecil.
            </p>
            <Dialog>
              <DialogTrigger className="mt-8 inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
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
          </section>

          <LandingFooter />
        </div>
      </div>
    </main>
  )
}
