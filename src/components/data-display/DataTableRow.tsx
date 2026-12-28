import { motion, type Variants } from "motion/react"
import { TableCell, TableRow } from "@/components/ui/table"
import { EASE, SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { DataColumn } from "./dataColumn"

export interface DataTableRowProps<Row> {
  row: Row
  rowIndex: number
  columns: DataColumn<Row>[]
  headerBg: string
  rowHover: string
  orderKey: string
  animated: boolean
}

const ROW_VARIANTS: Variants = {
  enter: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.2, ease: EASE.enter } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: EASE.exit } },
}

const CELL_VARIANTS: Variants = {
  enter: { height: 0, opacity: 0 },
  shown: { height: "auto", opacity: 1, transition: SPRING.smooth },
  exit: { height: 0, opacity: 0, transition: { duration: 0.16, ease: EASE.exit } },
}

export function DataTableRow<Row>({
  row,
  rowIndex,
  columns,
  headerBg,
  rowHover,
  orderKey,
  animated,
}: DataTableRowProps<Row>) {
  if (!animated) {
    return (
      <TableRow className="group hover:bg-transparent">
        {columns.map((column) => (
          <TableCell
            key={column.key}
            className={cn(
              "px-1.5 py-2 align-top transition-colors first:rounded-l-md last:rounded-r-md",
              rowHover,
              column.nowrap ? "whitespace-nowrap" : "whitespace-normal",
              column.wide && "min-w-44",
              column.align === "right" ? "text-right tabular-nums" : "text-left",
            )}
          >
            {column.cell(row, rowIndex)}
          </TableCell>
        ))}
      </TableRow>
    )
  }

  return (
    <motion.tr
      data-slot="table-row"
      layout="position"
      layoutDependency={orderKey}
      variants={ROW_VARIANTS}
      initial="enter"
      animate="shown"
      exit="exit"
      transition={{ layout: SPRING.smooth }}
      className="group hover:bg-transparent"
    >
      {columns.map((column) => (
        <TableCell
          key={column.key}
          className={cn(
            "px-1.5 py-0 align-top transition-colors first:rounded-l-md last:rounded-r-md",
            headerBg,
            rowHover,
            column.nowrap ? "whitespace-nowrap" : "whitespace-normal",
            column.wide && "min-w-44",
            column.align === "right" ? "text-right tabular-nums" : "text-left",
          )}
        >
          <motion.div variants={CELL_VARIANTS} className="-mx-1 overflow-hidden px-1 py-2">
            {column.cell(row, rowIndex)}
          </motion.div>
        </TableCell>
      ))}
    </motion.tr>
  )
}
