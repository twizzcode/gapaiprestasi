import { Skeleton } from "@/components/ui/skeleton"

export function PrestigiousTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid grid-cols-[7.5rem_11rem_7rem_7rem_9rem_1fr_8rem_7rem_6rem] border-b">
        {Array.from({ length: 9 }, (_, index) => (
          <div key={index} className="border-r p-3 last:border-r-0">
            <Skeleton className="mx-auto h-4 w-16" />
          </div>
        ))}
      </div>
      {Array.from({ length: 15 }, (_, rowIndex) => (
        <div key={rowIndex} className="grid h-20 grid-cols-[7.5rem_11rem_7rem_7rem_9rem_1fr_8rem_7rem_6rem] border-b last:border-b-0">
          {Array.from({ length: 9 }, (_, cellIndex) => (
            <div key={cellIndex} className="flex items-center border-r px-3 last:border-r-0">
              <Skeleton className={cellIndex === 0 ? "h-14 w-20 rounded-lg" : "h-4 w-full"} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
