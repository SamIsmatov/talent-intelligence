import { TableHead } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { DataColumn } from "./dataColumn"
import { SortArrow } from "./SortArrow"

export interface DataTableHeaderCellProps<Row> {
  column: DataColumn<Row>
  direction: "asc" | "desc" | null
  /** background of the card or panel the table sits on, so rows do not shine through */
  surfaceClass: string
  onSort: () => void
}

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const

export function DataTableHeaderCell<Row>({
  column,
  direction,
  surfaceClass,
  onSort,
}: DataTableHeaderCellProps<Row>) {
  const sortable = Boolean(column.sortValue)
  const isRight = column.align === "right"

  return (
    <TableHead
      title={column.title}
      aria-sort={sortable ? (direction ? ARIA_SORT[direction] : "none") : undefined}
      className={cn(
        "sticky top-0 z-10 h-auto align-bottom text-xs font-medium whitespace-normal text-muted-foreground",
        surfaceClass,
        sortable ? "p-0" : "px-1.5 py-2",
        isRight ? "text-right tabular-nums" : "text-left",
      )}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group flex w-full cursor-pointer items-center rounded-md px-1.5 py-2 text-xs font-medium transition-colors",
            "hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
            isRight ? "justify-end text-right" : "justify-start text-left",
            direction && "text-heading",
          )}
        >
          <span className="relative">
            {column.header}
            {/* outside the text, so the arrow never makes a column wider */}
            <span className={cn("absolute top-0.5", isRight ? "right-full mr-0.5" : "left-full ml-0.5")}>
              <SortArrow direction={direction} />
            </span>
          </span>
        </button>
      ) : (
        column.header
      )}
    </TableHead>
  )
}
