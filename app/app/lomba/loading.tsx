export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="h-6 w-32 animate-pulse rounded-full bg-muted" />
        <div className="mt-5 h-12 w-full max-w-xl animate-pulse rounded-lg bg-muted md:h-16" />
        <div className="mt-4 h-6 w-full max-w-2xl animate-pulse rounded bg-muted" />
      </section>

      <div className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-2 md:grid-cols-[1fr_auto_auto]">
        <div className="col-span-2 h-8 animate-pulse rounded-lg bg-muted md:col-span-1" />
        <div className="h-8 animate-pulse rounded-lg bg-muted" />
        <div className="h-8 animate-pulse rounded-lg bg-muted" />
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
