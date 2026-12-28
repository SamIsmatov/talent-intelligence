import type { ReactNode } from "react"
import { ChevronRight } from "lucide-react"
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react"
import type { PivotRow } from "@/domain/pivot"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface PivotRowGroupProps {
  row: PivotRow
  collapsed: boolean
  onToggle: () => void
  /** the value cells of a row; `parentLabel` is set for inner rows */
  renderCells: (row: PivotRow, parentLabel?: string) => ReactNode
}

const ROW = "col-span-full grid grid-cols-subgrid"
const ROW_HEAD = "sticky left-0 z-10 flex min-h-10 min-w-0 items-center gap-1 bg-card pr-2 text-sm"

/** A row of the pivot table with its inner rows, which fold in and out. */
export function PivotRowGroup({ row, collapsed, onToggle, renderCells }: PivotRowGroupProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const hasChildren = row.children.length > 0

  return (
    <motion.div
      layout={reduced ? false : "position"}
      transition={SPRING.smooth}
      className={cn(ROW, "gap-y-1")}
    >
      <div role="row" className={ROW}>
        <div role="rowheader" title={row.label} className={cn(ROW_HEAD, "pl-2 font-medium text-heading")}>
          {hasChildren && (
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label={`${collapsed ? "Open" : "Close"} ${row.label}`}
              onClick={onToggle}
              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <ChevronRight
                aria-hidden="true"
                className={cn("size-4 transition-transform duration-200", !collapsed && "rotate-90")}
              />
            </button>
          )}
          <span className="truncate">{row.label}</span>
        </div>
        {renderCells(row)}
      </div>
      <AnimatePresence initial={false}>
        {hasChildren && !collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : SPRING.smooth}
            className={cn(ROW, "gap-y-1 overflow-clip")}
          >
            {row.children.map((child) => (
              <div key={child.key} role="row" className={ROW}>
                <div
                  role="rowheader"
                  title={child.label}
                  className={cn(ROW_HEAD, "pl-9 text-muted-foreground")}
                >
                  <span className="truncate">{child.label}</span>
                </div>
                {renderCells(child, row.label)}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
