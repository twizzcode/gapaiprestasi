export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="space-y-3">
        <div className="h-9 w-56 animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-80 animate-pulse rounded bg-muted" />
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="mb-8 flex gap-3 overflow-hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-14 min-w-44 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>

        <div className="grid gap-5">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="grid gap-2">
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
              <div className="h-10 animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
          <div className="h-28 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 w-36 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  )
}
