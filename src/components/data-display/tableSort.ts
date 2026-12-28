import type { TableSort } from "@/store/tableSort"
import type { DataColumn } from "./dataColumn"

type SortValue = string | number | null

function isMissing(value: SortValue | undefined): boolean {
  return value == null || (typeof value === "number" && Number.isNaN(value))
}

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") {
    return a < b ? -1 : a > b ? 1 : 0
  }
  return String(a).localeCompare(String(b))
}

function firstDirection<Row>(column: DataColumn<Row>): "asc" | "desc" {
  return column.sortFirst ?? (column.align === "right" ? "desc" : "asc")
}

export function nextSort<Row>(column: DataColumn<Row>, current: TableSort): TableSort {
  const first = firstDirection(column)
  if (current?.key !== column.key) {
    return { key: column.key, direction: first }
  }
  const second = first === "asc" ? "desc" : "asc"
  return current.direction === first ? { key: column.key, direction: second } : null
}

export function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly DataColumn<Row>[],
  sort: TableSort,
): Row[] {
  if (!sort) return rows.slice()
  const column = columns.find((candidate) => candidate.key === sort.key)
  const getValue = column?.sortValue
  if (!getValue) return rows.slice()

  const direction = sort.direction === "asc" ? 1 : -1

  return rows
    .map((row, index) => ({ row, index, value: getValue(row) }))
    .sort((a, b) => {
      const aVal = a.value
      const bVal = b.value
      const aMissing = isMissing(aVal)
      const bMissing = isMissing(bVal)
      if (aMissing && bMissing) return a.index - b.index
      if (aMissing || aVal == null) return 1
      if (bMissing || bVal == null) return -1

      const order = compareValues(aVal, bVal)
      return order !== 0 ? order * direction : a.index - b.index
    })
    .map((entry) => entry.row)
}
