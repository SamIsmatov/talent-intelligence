import { create } from "zustand"
import type { PivotField, PivotMeasure, PivotSort } from "@/domain/pivot"

const MAX_ROW_FIELDS = 2

export type ExploreWell = "rows" | "columns"

interface ExploreFields {
  rows: PivotField[]
  column: PivotField | null
  measure: PivotMeasure
}

interface ExploreState extends ExploreFields {
  sort: PivotSort | null
  collapsedKeys: string[]
  selectedKey: string | null
  showView: (fields: ExploreFields) => void
  placeField: (field: PivotField, well: ExploreWell) => void
  removeField: (field: PivotField) => void
  swapAxes: () => void
  setMeasure: (measure: PivotMeasure) => void
  setSort: (sort: PivotSort | null) => void
  toggleRow: (key: string) => void
  selectCell: (key: string | null) => void
}

/** Sorting, folding and selection belong to one arrangement of fields. */
const FRESH = { sort: null, collapsedKeys: [], selectedKey: null }

export const useExploreStore = create<ExploreState>((set) => ({
  rows: ["Project"],
  column: "Difficulty",
  measure: "KPI index",
  ...FRESH,
  showView: (fields) => set({ ...fields, ...FRESH }),
  placeField: (field, well) =>
    set(({ rows, column }) => {
      if (well === "columns") {
        const others = rows.filter((item) => item !== field)
        // A field that comes from the rows changes places with the old column.
        const nextRows = rows.includes(field) && column ? [column, ...others] : others
        return { rows: nextRows.slice(0, MAX_ROW_FIELDS), column: field, ...FRESH }
      }
      if (rows.includes(field)) return { rows: [...rows].reverse(), ...FRESH }
      const nextRows = [...rows.slice(0, MAX_ROW_FIELDS - 1), field]
      return { rows: nextRows, column: column === field ? null : column, ...FRESH }
    }),
  removeField: (field) =>
    set(({ rows, column }) => ({
      rows: rows.filter((item) => item !== field),
      column: column === field ? null : column,
      ...FRESH,
    })),
  swapAxes: () =>
    set(({ rows, column }) => ({
      rows: [...(column ? [column] : []), ...rows.slice(1)],
      column: rows[0] ?? null,
      ...FRESH,
    })),
  setMeasure: (measure) => set({ measure }),
  setSort: (sort) => set({ sort }),
  toggleRow: (key) =>
    set(({ collapsedKeys }) => ({
      collapsedKeys: collapsedKeys.includes(key)
        ? collapsedKeys.filter((item) => item !== key)
        : [...collapsedKeys, key],
    })),
  selectCell: (selectedKey) => set({ selectedKey }),
}))
