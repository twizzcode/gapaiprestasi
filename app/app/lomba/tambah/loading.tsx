export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 md:py-12">
      <div className="w-full overflow-hidden pb-4">
        <div className="flex gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="grid min-w-44 gap-1 rounded-lg p-2">
              <div className="h-5 w-28 animate-pulse rounded bg-muted" />
              <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="grid gap-2">
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="h-10 animate-pulse rounded-lg bg-muted" />
          </div>
        ))}
        <div className="grid gap-2">
          <div className="h-4 w-56 animate-pulse rounded bg-muted" />
          <div className="h-36 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="grid gap-2">
              <div className="h-4 w-36 animate-pulse rounded bg-muted" />
              <div className="h-10 animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
        <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  )
}
