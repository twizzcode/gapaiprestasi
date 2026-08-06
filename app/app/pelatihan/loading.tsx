export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Pelatihan Gapai Prestasi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Tingkatkan Skill Lewat Pelatihan Terbaik
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan workshop, bootcamp, dan kelas pengembangan diri untuk mendukung prestasimu.
        </p>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto]">
          <div className="col-span-2 h-8 animate-pulse rounded-lg bg-muted md:col-span-1" />
          <div className="h-8 animate-pulse rounded-lg bg-muted md:w-40" />
          <div className="h-8 animate-pulse rounded-lg bg-muted md:w-40" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: 7 }, (_, index) => <div key={index} className="h-8 w-24 animate-pulse rounded-lg bg-muted" />)}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border bg-card">
            <div className="aspect-[4/5] animate-pulse bg-muted" />
            <div className="space-y-3 p-4">
              <div className="h-4 animate-pulse rounded bg-muted" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-8 animate-pulse rounded-lg bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
