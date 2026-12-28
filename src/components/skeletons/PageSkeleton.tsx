import { PageHeader } from "@/components/layout/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { PageKey } from "@/types"
import { SkeletonCard } from "./SkeletonCard"
import { PAGES_WITHOUT_BAR, SKELETON_LAYOUTS } from "./skeletonLayouts"

export interface PageSkeletonProps {
  page: PageKey
}

/** The layout of a page while its data is loading. */
export function PageSkeleton({ page }: PageSkeletonProps) {
  return (
    <div role="status" aria-label="Loading" className="flex h-svh flex-col gap-4 overflow-hidden p-4 md:p-6">
      <PageHeader page={page} />
      <div aria-hidden="true" className="contents">
        {!PAGES_WITHOUT_BAR.includes(page) && (
          <div className="flex h-13 shrink-0 items-center gap-2 rounded-xl bg-card px-3">
            <Skeleton className="h-8 w-28 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-20 rounded-lg" />
          </div>
        )}
        {SKELETON_LAYOUTS[page].map((row, rowIndex) => (
          <div key={rowIndex} className={cn("grid min-h-0 shrink-0 gap-4", row.className)}>
            {row.cells.map((cell, cellIndex) => (
              <SkeletonCard key={cellIndex} {...cell} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
