import { useState } from "react"
import { AnimatePresence, useReducedMotionConfig } from "motion/react"
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table"
import type { TableSort } from "@/store/tableSort"
import type { DataColumn } from "./dataColumn"
import { DataTableHeaderCell } from "./DataTableHeaderCell"
import { DataTableRow } from "./DataTableRow"
import { EmptyState } from "./EmptyState"
import { SURFACE_BG, useSurface } from "./surface"
import { nextSort, sortRows } from "./tableSort"

export interface DataTableProps<Row> {
  columns: DataColumn<Row>[]
  rows: Row[]
  rowKey: (row: Row) => string
  emptyText?: string
  sort?: TableSort
  onSortChange?: (sort: TableSort) => void
  defaultSort?: TableSort
}

const MAX_ANIMATED_ROWS = 80

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  emptyText = "No data",
  sort,
  onSortChange,
  defaultSort = null,
}: DataTableProps<Row>) {
  const surface = useSurface()
  const reduced = Boolean(useReducedMotionConfig())
  const [internalSort, setInternalSort] = useState<TableSort>(defaultSort)
  const isControlled = sort !== undefined
  const activeSort = isControlled ? sort : internalSort
  const sortedRows = sortRows(rows, columns, activeSort)
  const headerBg = SURFACE_BG[surface]
  const rowHover = surface === "muted" ? "group-hover:bg-field" : "group-hover:bg-muted"
  const animateRows = !reduced && sortedRows.length <= MAX_ANIMATED_ROWS
  const orderKey = sortedRows.map(rowKey).join("\0")

  function handleSort(column: DataColumn<Row>) {
    const next = nextSort(column, activeSort)
    if (!isControlled) setInternalSort(next)
    onSortChange?.(next)
  }

  return (
    <Table className="border-separate border-spacing-0">
      <TableHeader className={headerBg}>
        <TableRow className="hover:bg-transparent">
          {columns.map((column) => (
            <DataTableHeaderCell
              key={column.key}
              column={column}
              direction={activeSort?.key === column.key ? activeSort.direction : null}
              surfaceClass={headerBg}
              onSort={() => handleSort(column)}
            />
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {animateRows ? (
          <AnimatePresence initial={false}>
            {sortedRows.length === 0 ? (
              <TableRow key="__empty__" className="hover:bg-transparent">
                <TableCell colSpan={Math.max(1, columns.length)} className="p-0 whitespace-normal">
                  <EmptyState>{emptyText}</EmptyState>
                </TableCell>
              </TableRow>
            ) : (
              sortedRows.map((row, index) => (
                <DataTableRow
                  key={rowKey(row)}
                  row={row}
                  rowIndex={index}
                  columns={columns}
                  headerBg={headerBg}
                  rowHover={rowHover}
                  orderKey={orderKey}
                  animated={true}
                />
              ))
            )}
          </AnimatePresence>
        ) : sortedRows.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={Math.max(1, columns.length)} className="p-0 whitespace-normal">
              <EmptyState>{emptyText}</EmptyState>
            </TableCell>
          </TableRow>
        ) : (
          sortedRows.map((row, index) => (
            <DataTableRow
              key={rowKey(row)}
              row={row}
              rowIndex={index}
              columns={columns}
              headerBg={headerBg}
              rowHover={rowHover}
              orderKey={orderKey}
              animated={false}
            />
          ))
        )}
      </TableBody>
    </Table>
  )
}
