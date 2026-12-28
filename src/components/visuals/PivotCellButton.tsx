import { motion } from "motion/react"
import { formatPivotValue, type PivotMeasure, type PivotTable } from "@/domain/pivot"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { pivotHeatScale, type PivotGridCellItem, type PivotHeat } from "./pivotGridModel"

export interface PivotCellButtonProps {
  item: PivotGridCellItem
  table: PivotTable
  measure: PivotMeasure
  selected: boolean
  onSelect: (item: PivotGridCellItem) => void
}

function heatClass(heat: PivotHeat): string {
  if (heat.kind === "empty") return "bg-hatch text-muted-foreground"
  if (heat.kind === "danger") return "bg-danger-soft text-danger-text"
  return heat.kind === "heat" && heat.contrast ? "text-heat-contrast" : "text-heading"
}

function heatFill(heat: PivotHeat): string | undefined {
  if (heat.kind !== "count" && heat.kind !== "heat") return undefined
  const token = heat.kind === "count" ? "--neutral" : "--heat"
  return `color-mix(in srgb, var(${token}) ${heat.mix}%, var(--card))`
}

/** One value of the pivot table. Pressing it shows the students behind it. */
export function PivotCellButton({ item, table, measure, selected, onSelect }: PivotCellButtonProps) {
  const { cell, heat: isTinted, rowLabel, columnLabel } = item
  const heat = pivotHeatScale(cell.value, measure, table.min, table.max)
  const shown = formatPivotValue(cell.value, measure)

  return (
    <motion.button
      type="button"
      disabled={cell.value == null}
      aria-pressed={selected}
      aria-label={`${rowLabel}, ${columnLabel}: ${shown}`}
      onClick={() => onSelect(item)}
      whileTap={{ scale: 0.96 }}
      transition={SPRING.snappy}
      style={{ backgroundColor: isTinted && !selected ? heatFill(heat) : undefined }}
      className={cn(
        "flex min-h-10 w-full items-center justify-end rounded-md px-2.5 text-sm font-semibold tabular-nums",
        "transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
        cell.value != null && "cursor-pointer",
        selected
          ? "bg-primary text-primary-foreground"
          : isTinted
            ? heatClass(heat)
            : "bg-muted text-heading hover:bg-field-hover",
      )}
    >
      {shown}
    </motion.button>
  )
}
