import { PrestigiousTableSkeleton } from "@/components/competition/prestigious/table-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="mt-5 h-12 w-full max-w-xl rounded-lg md:h-16" />
        <Skeleton className="mt-4 h-6 w-full max-w-2xl rounded" />
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 md:flex-row">
        <Skeleton className="h-8 flex-1" />
        <div className="flex gap-0.5">
          <Skeleton className="h-8 w-16 rounded-r-none" />
          <Skeleton className="h-8 w-16 rounded-l-none" />
        </div>
      </div>

      <PrestigiousTableSkeleton />

      <div className="flex justify-center gap-1">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-9" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  )
}
