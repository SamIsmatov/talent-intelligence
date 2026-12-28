import {
  isCountMeasure,
  isPercentMeasure,
  type PivotCell,
  type PivotMeasure,
  type PivotRow,
  type PivotTable,
} from "@/domain/pivot"

export const GRAND_TOTAL_KEY = "grandTotal"

export type PivotHeat =
  | { kind: "empty" }
  | { kind: "count"; mix: string }
  | { kind: "danger" }
  | { kind: "heat"; mix: string; contrast: boolean }

export function pivotHeatScale(
  value: number | null,
  measure: PivotMeasure,
  min: number,
  max: number,
): PivotHeat {
  if (value == null) return { kind: "empty" }
  if (isCountMeasure(measure)) {
    const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0.5
    return { kind: "count", mix: (14 + ratio * 62).toFixed(1) }
  }
  const score = isPercentMeasure(measure) ? value * 100 : value
  const shown = Math.round(score)
  if (shown < 50) return { kind: "danger" }
  const mix = (12 + ((Math.min(100, Math.max(50, score)) - 50) / 50) * 75).toFixed(1)
  return { kind: "heat", mix, contrast: shown >= 90 }
}

export interface PivotGridHeader {
  key: string
  label: string
  right: boolean
}

export interface PivotGridCellItem {
  key: string
  cell: PivotCell
  rowLabel: string
  columnLabel: string
  heat: boolean
}

export function pivotGridTemplate(colCount: number): string {
  return colCount > 0
    ? `minmax(11rem, 1.5fr) repeat(${colCount}, minmax(4.75rem, 1fr)) minmax(5.25rem, 1fr)`
    : "minmax(11rem, 1.5fr) minmax(5.25rem, 1fr)"
}

export function pivotGridHeaders(
  table: PivotTable,
  rowLabel: string,
  measure: PivotMeasure,
): PivotGridHeader[] {
  const hasCols = table.columns.length > 0
  return [
    { key: "__row__", label: rowLabel, right: false },
    ...table.columns.map((col) => ({ key: col, label: col, right: true })),
    { key: "__total__", label: hasCols ? "Total" : measure, right: true },
  ]
}

export function pivotRowCellItems(
  row: PivotRow,
  columns: string[],
  measure: PivotMeasure,
  parentLabel?: string,
): PivotGridCellItem[] {
  const hasCols = columns.length > 0
  const full = parentLabel ? `${parentLabel} · ${row.label}` : row.label
  return [
    ...columns.map((col, i) => ({
      key: `cell:${row.key}\t${col}`,
      cell: row.cells[i],
      rowLabel: full,
      columnLabel: col,
      heat: true,
    })),
    {
      key: `cell:${row.key}\t__total__`,
      cell: row.total,
      rowLabel: full,
      columnLabel: hasCols ? "Total" : measure,
      heat: !hasCols,
    },
  ]
}

export function pivotTotalCellItems(table: PivotTable, measure: PivotMeasure): PivotGridCellItem[] {
  const hasCols = table.columns.length > 0
  return [
    ...table.columns.map((col, i) => ({
      key: `colTotal:${col}`,
      cell: table.totals[i],
      rowLabel: "Total",
      columnLabel: col,
      heat: false,
    })),
    {
      key: GRAND_TOTAL_KEY,
      cell: table.grandTotal,
      rowLabel: "Total",
      columnLabel: hasCols ? "Total" : measure,
      heat: false,
    },
  ]
}

/** The cell with this key in the current table, or null when it no longer exists. */
export function findPivotCell(
  table: PivotTable,
  measure: PivotMeasure,
  key: string | null,
): PivotGridCellItem | null {
  if (!key) return null
  const items = [
    ...pivotTotalCellItems(table, measure),
    ...table.rows.flatMap((row) => [
      ...pivotRowCellItems(row, table.columns, measure),
      ...row.children.flatMap((child) => pivotRowCellItems(child, table.columns, measure, row.label)),
    ]),
  ]
  const item = items.find((candidate) => candidate.key === key)
  return item && item.cell.value != null ? item : null
}
