import { Skeleton } from "@/components/ui/skeleton"

export function CompetitionDetailSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-6 md:py-8">
      <Skeleton className="h-48 rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
        <div className="hidden space-y-4 lg:block">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
