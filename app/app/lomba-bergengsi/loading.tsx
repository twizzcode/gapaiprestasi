import { PrestigiousTableSkeleton } from "@/components/competition/prestigious/table-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Lomba Bergengsi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Raih Prestasi Lewat Lomba Bergengsi
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan informasi lomba bergengsi tingkat nasional dan internasional.
        </p>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 md:flex-row">
        <Skeleton className="h-8 flex-1" />
        <Skeleton className="h-8 w-full md:w-32" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-end">
          <Skeleton className="h-8 w-28" />
        </div>
        <PrestigiousTableSkeleton />
      </div>

      <div className="flex justify-center gap-1">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-9" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  )
}
