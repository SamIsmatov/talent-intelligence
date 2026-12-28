import type { ReactNode } from "react"

export interface DataColumn<Row> {
  key: string
  header: string
  title?: string
  align?: "left" | "right"
  nowrap?: boolean
  /** names and longer text: keeps a readable width when the table is tight */
  wide?: boolean
  cell(row: Row, index: number): ReactNode
  sortValue?(row: Row): string | number | null
  sortFirst?: "asc" | "desc"
}
