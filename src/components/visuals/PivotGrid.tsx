import type { CSSProperties } from "react"
import {
  sortPivotRows,
  type PivotMeasure,
  type PivotRow,
  type PivotSort,
  type PivotTable,
} from "@/domain/pivot"
import { PivotCellButton } from "./PivotCellButton"
import { PivotHeaderButton } from "./PivotHeaderButton"
import { PivotRowGroup } from "./PivotRowGroup"
import {
  pivotGridHeaders,
  pivotGridTemplate,
  pivotRowCellItems,
  pivotTotalCellItems,
  type PivotGridCellItem,
} from "./pivotGridModel"

export interface PivotGridProps {
  table: PivotTable
  rowLabel: string
  measure: PivotMeasure
  sort: PivotSort | null
  onSortChange: (sort: PivotSort | null) => void
  selectedKey: string | null
  onSelect: (item: PivotGridCellItem) => void
  collapsedKeys: string[]
  onToggleRow: (rowKey: string) => void
}

/** Pivot table: tinted values, totals, rows that fold, sorting by any column. */
export function PivotGrid({
  table,
  rowLabel,
  measure,
  sort,
  onSortChange,
  selectedKey,
  onSelect,
  collapsedKeys,
  onToggleRow,
}: PivotGridProps) {
  // Rows grow a little to use free height, but never past a comfortable size.
  const style: CSSProperties = {
    gridTemplateColumns: pivotGridTemplate(table.columns.length),
    gridTemplateRows: "max-content",
    gridAutoRows: "minmax(min-content, 3rem)",
  }

  const renderItems = (items: PivotGridCellItem[]) =>
    items.map((item) => (
      <div key={item.key} role="cell" className="grid">
        <PivotCellButton
          item={item}
          table={table}
          measure={measure}
          selected={item.key === selectedKey}
          onSelect={onSelect}
        />
      </div>
    ))
  const renderCells = (row: PivotRow, parentLabel?: string) =>
    renderItems(pivotRowCellItems(row, table.columns, measure, parentLabel))

  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <div
        role="table"
        aria-label={`${measure} by ${rowLabel}`}
        className="grid min-h-full gap-1"
        style={style}
      >
        <div role="row" className="col-span-full grid grid-cols-subgrid">
          {pivotGridHeaders(table, rowLabel, measure).map((header) => (
            <PivotHeaderButton key={header.key} header={header} sort={sort} onSortChange={onSortChange} />
          ))}
        </div>
        {sortPivotRows(table.rows, table.columns, sort).map((row) => (
          <PivotRowGroup
            key={row.key}
            row={row}
            collapsed={collapsedKeys.includes(row.key)}
            onToggle={() => onToggleRow(row.key)}
            renderCells={renderCells}
          />
        ))}
        <div role="row" className="col-span-full grid grid-cols-subgrid">
          <div
            role="rowheader"
            className="sticky left-0 z-10 flex min-h-10 items-center rounded-md bg-muted pl-2 text-sm font-semibold text-heading"
          >
            Total
          </div>
          {renderItems(pivotTotalCellItems(table, measure))}
        </div>
      </div>
    </div>
  )
}
