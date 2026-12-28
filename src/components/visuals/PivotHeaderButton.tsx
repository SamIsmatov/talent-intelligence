import { SortArrow } from "@/components/data-display/SortArrow"
import { nextPivotSort, type PivotSort } from "@/domain/pivot"
import { cn } from "@/lib/utils"
import type { PivotGridHeader } from "./pivotGridModel"

export interface PivotHeaderButtonProps {
  header: PivotGridHeader
  sort: PivotSort | null
  onSortChange: (sort: PivotSort | null) => void
}

/** Column name of the pivot table; sorts the rows by that column. */
export function PivotHeaderButton({ header, sort, onSortChange }: PivotHeaderButtonProps) {
  const direction = sort?.key === header.key ? sort.direction : null

  return (
    <div
      role="columnheader"
      aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none"}
      className={cn("sticky top-0 bg-card", header.right ? "z-20" : "left-0 z-30")}
    >
      <button
        type="button"
        onClick={() => onSortChange(nextPivotSort(header.key, sort))}
        className={cn(
          "group flex h-9 w-full cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors",
          "hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
          header.right && "flex-row-reverse",
          direction ? "text-heading" : "text-muted-foreground",
        )}
      >
        <span className="truncate">{header.label}</span>
        <SortArrow direction={direction} />
      </button>
    </div>
  )
}
