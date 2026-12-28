import { useRef, type ReactNode } from "react"
import { FilterBar } from "@/components/filters/FilterBar"
import { PAGE_FILTERS } from "@/config/pageFilters"
import { cn } from "@/lib/utils"
import type { PageKey } from "@/types"
import { PageHeader } from "./PageHeader"
import { SampleMark } from "./SampleMark"
import { StickyToolbar } from "./StickyToolbar"
import { useScrollMemory } from "./useScrollMemory"

export interface PageLayoutProps {
  page: PageKey
  filterSummary?: string
  notes?: ReactNode[]
  title?: string
  /** extra controls in the filter bar, such as sorting */
  controls?: ReactNode
  /** takes the place of the filter bar on pages without filters */
  toolbar?: ReactNode
  className?: string
  children: ReactNode
}

export function PageLayout({
  page,
  filterSummary,
  notes,
  title,
  controls,
  toolbar,
  className,
  children,
}: PageLayoutProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const isFit = /\bfit:/.test(className ?? "")

  const hasFilters = PAGE_FILTERS[page].all.length > 0

  useScrollMemory(bodyRef)

  return (
    <div
      className={cn("flex flex-col gap-4 p-4 md:p-6", isFit && "fit:h-svh fit:shrink-0 fit:overflow-hidden")}
    >
      <PageHeader page={page} title={title} notes={notes}>
        <SampleMark />
      </PageHeader>
      {(toolbar || hasFilters) && (
        <StickyToolbar>
          {toolbar ?? (
            <FilterBar page={page} summary={filterSummary}>
              {controls}
            </FilterBar>
          )}
        </StickyToolbar>
      )}
      <div
        data-vt="page-body"
        className={cn("flex min-h-0 flex-col gap-4 bg-background", isFit && "fit:flex-1")}
      >
        <div
          ref={bodyRef}
          className={cn(
            "-m-1 grid min-h-0 min-w-0 grid-cols-1 gap-4 p-1 *:min-h-0 *:min-w-0",
            isFit && "fit:-mb-6 fit:min-h-0 fit:flex-1 fit:overflow-auto fit:pb-6",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
