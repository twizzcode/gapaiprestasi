export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-8 md:gap-8 md:py-12">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">Beasiswa Gapai Prestasi</span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">Dapatkan Beasiswamu</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">Temukan beasiswa berdasarkan jenjang, tipe bantuan, dan universitas.</p>
      </section>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <div className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
          <div className="h-8 animate-pulse rounded-lg bg-muted" />
          <div className="h-8 animate-pulse rounded-lg bg-muted md:w-44" />
          <div className="h-8 animate-pulse rounded-lg bg-muted md:w-44" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-8 w-24 animate-pulse rounded-lg bg-muted" />)}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-end">
          <div className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="overflow-hidden rounded-xl border bg-card">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="grid gap-3 border-b p-4 last:border-b-0 md:grid-cols-[1fr_8rem_8rem_5rem]">
              <div className="h-4 animate-pulse rounded bg-muted" />
              <div className="h-4 animate-pulse rounded bg-muted" />
              <div className="h-4 animate-pulse rounded bg-muted" />
              <div className="h-4 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
