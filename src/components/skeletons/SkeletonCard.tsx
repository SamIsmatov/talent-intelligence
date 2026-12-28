import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { SkeletonBody } from "./skeletonLayouts"

export interface SkeletonCardProps {
  body: SkeletonBody
  count?: number
  className?: string
}

const WIDTHS = ["w-full", "w-4/5", "w-3/5", "w-2/3", "w-2/5", "w-1/2"]
const HEIGHTS = ["h-3/5", "h-4/5", "h-1/2", "h-full", "h-2/3", "h-3/4"]

/** Empty card with the rough shape of what will be in it. */
export function SkeletonCard({ body, count = 1, className }: SkeletonCardProps) {
  const items = Array.from({ length: count }, (_, index) => index)

  return (
    <div
      className={cn("flex min-h-0 min-w-0 flex-col gap-4 overflow-hidden rounded-xl bg-card p-5", className)}
    >
      {body === "kpi" ? (
        <>
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-6 w-1/3" />
        </>
      ) : body === "person" ? (
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-2.5 w-2/5" />
          </div>
        </div>
      ) : (
        <Skeleton className="h-3.5 w-32 shrink-0" />
      )}
      {body === "donut" && <Skeleton className="m-auto size-44 rounded-full" />}
      {body === "columns" && (
        <div className="flex min-h-40 flex-1 items-end gap-4">
          {items.map((index) => (
            <Skeleton key={index} className={cn("flex-1", HEIGHTS[index % HEIGHTS.length])} />
          ))}
        </div>
      )}
      {body === "bars" &&
        items.map((index) => (
          <Skeleton key={index} className={cn("h-8 shrink-0", WIDTHS[index % WIDTHS.length])} />
        ))}
      {body === "rows" &&
        items.map((index) => (
          <div key={index} className="flex shrink-0 items-center gap-3">
            <Skeleton className={cn("h-3", index % 2 ? "w-2/5" : "w-1/2")} />
            <Skeleton className="ml-auto h-5 w-10" />
          </div>
        ))}
      {body === "cells" && (
        <div className="grid grid-cols-6 gap-1 md:grid-cols-9">
          {items.map((index) => (
            <Skeleton key={index} className="h-10" />
          ))}
        </div>
      )}
    </div>
  )
}
