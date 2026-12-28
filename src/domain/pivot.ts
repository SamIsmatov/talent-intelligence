import { formatNumber, formatPercent, parseDay } from "@/lib/format"
import type { Run, Student, StudentRun } from "@/types"
import { levelRank, RUN_STATUS_ORDER, runStatusLabel } from "./runs"
import { average, runResult } from "./scoring"
import { participation, READINESS_ORDER, roleLabel, sortStudents } from "./students"

export type PivotField =
  "Team" | "Project" | "Difficulty" | "Status" | "Readiness" | "Role" | "Result" | "Started" | "Student"

export type PivotMeasure =
  "Students" | "Scenario runs" | "KPI index" | "Scenario score" | "Technical" | "Pass rate" | "Attendance"

export interface PivotCell {
  value: number | null
  students: Student[]
}

export interface PivotRow {
  key: string
  label: string
  depth: 0 | 1
  cells: PivotCell[]
  total: PivotCell
  children: PivotRow[]
}

export interface PivotTable {
  columns: string[]
  rows: PivotRow[]
  totals: PivotCell[]
  grandTotal: PivotCell
  min: number
  max: number
}

export interface PivotSort {
  key: string
  direction: "asc" | "desc"
}

export interface PivotRecord {
  student: Student
  run: Run
  entry: StudentRun
}

export const PIVOT_FIELDS: PivotField[] = [
  "Team",
  "Project",
  "Difficulty",
  "Status",
  "Readiness",
  "Role",
  "Result",
  "Started",
  "Student",
]

export const PIVOT_MEASURES: PivotMeasure[] = [
  "Students",
  "Scenario runs",
  "KPI index",
  "Scenario score",
  "Technical",
  "Pass rate",
  "Attendance",
]

const MONTH_FORMAT = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" })

interface FieldBucketValue {
  label: string
  order: number
}

export function isCountMeasure(measure: PivotMeasure): boolean {
  return measure === "Students" || measure === "Scenario runs"
}

export function isPercentMeasure(measure: PivotMeasure): boolean {
  return measure === "Pass rate" || measure === "Attendance"
}

export function buildPivotRecords(view: { students: Student[]; runs: Run[] }): PivotRecord[] {
  const runByCode = new Map(view.runs.map((run) => [run.code, run]))
  const records: PivotRecord[] = []
  for (const student of view.students) {
    for (const entry of student.history) {
      const run = runByCode.get(entry.runCode)
      if (run) {
        records.push({ student, run, entry })
      }
    }
  }
  return records
}

function startedFieldValue(start: string): FieldBucketValue {
  const match = /^(\d{4})-(\d{2})/.exec(start)
  if (!match) {
    const date = parseDay(start)
    if (Number.isNaN(date.getTime())) {
      return { label: start, order: Number.MAX_SAFE_INTEGER }
    }
    return {
      label: MONTH_FORMAT.format(date),
      order: date.getFullYear() * 12 + date.getMonth(),
    }
  }
  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  return {
    label: MONTH_FORMAT.format(new Date(year, monthIndex, 15)),
    order: year * 12 + monthIndex,
  }
}

export function recordFieldValue(record: PivotRecord, field: PivotField): string {
  return extractFieldValue(record, field).label
}

function extractFieldValue(record: PivotRecord, field: PivotField): FieldBucketValue {
  switch (field) {
    case "Team":
      return { label: record.run.teamCode, order: 0 }
    case "Project":
      return { label: record.run.project, order: 0 }
    case "Difficulty":
      return { label: record.run.level, order: levelRank(record.run.level) }
    case "Status": {
      const label = runStatusLabel(record.run)
      const rank = RUN_STATUS_ORDER.indexOf(label)
      return { label, order: rank === -1 ? 99 : rank }
    }
    case "Readiness": {
      const rank = READINESS_ORDER.indexOf(record.student.readiness)
      return { label: record.student.readiness, order: rank === -1 ? 99 : rank }
    }
    case "Role":
      return { label: roleLabel(record.entry.role), order: 0 }
    case "Result":
      return {
        label: record.entry.completed ? runResult(record.entry).label : participation(record.entry).label,
        order: 0,
      }
    case "Started":
      return startedFieldValue(record.run.start)
    case "Student":
      return { label: record.student.name, order: 0 }
  }
}

function technicalScore(entry: StudentRun): number | null {
  return average(entry.skills.filter((skill) => skill.group === "Technical").map((skill) => skill.score))
}

export function computeMeasure(records: PivotRecord[], measure: PivotMeasure): number | null {
  if (records.length === 0) {
    return null
  }
  switch (measure) {
    case "Students":
      return new Set(records.map((record) => record.student.id)).size
    case "Scenario runs":
      return new Set(records.map((record) => record.run.code)).size
    case "KPI index":
      return average(records.map((record) => record.entry.index))
    case "Scenario score":
      return average(records.map((record) => record.entry.score))
    case "Technical":
      return average(records.map((record) => technicalScore(record.entry)))
    case "Pass rate": {
      const assessed = records.filter((record) => record.entry.completed && record.entry.assessed)
      if (assessed.length === 0) {
        return null
      }
      const passedCount = assessed.filter((record) => record.entry.passed).length
      return passedCount / assessed.length
    }
    case "Attendance":
      return average(records.map((record) => record.entry.attendance))
  }
}

function uniqueStudents(records: PivotRecord[]): Student[] {
  const byId = new Map<string, Student>()
  for (const record of records) {
    byId.set(record.student.id, record.student)
  }
  return sortStudents([...byId.values()])
}

function makeCell(records: PivotRecord[], measure: PivotMeasure): PivotCell {
  return {
    value: computeMeasure(records, measure),
    students: uniqueStudents(records),
  }
}

interface GroupedBucket {
  label: string
  order: number
  records: PivotRecord[]
}

function groupByField(records: PivotRecord[], field: PivotField): GroupedBucket[] {
  const buckets = new Map<string, GroupedBucket>()
  for (const record of records) {
    const { label, order } = extractFieldValue(record, field)
    const existing = buckets.get(label)
    if (existing) {
      existing.records.push(record)
    } else {
      buckets.set(label, { label, order, records: [record] })
    }
  }
  return [...buckets.values()].sort(
    (first, second) => first.order - second.order || first.label.localeCompare(second.label),
  )
}

function buildRowCells(
  rowRecords: PivotRecord[],
  columnField: PivotField | null,
  columns: string[],
  measure: PivotMeasure,
): PivotCell[] {
  if (!columnField || columns.length === 0) {
    return []
  }
  const byColumn = new Map<string, PivotRecord[]>()
  for (const column of columns) {
    byColumn.set(column, [])
  }
  for (const record of rowRecords) {
    const columnLabel = extractFieldValue(record, columnField).label
    byColumn.get(columnLabel)?.push(record)
  }
  return columns.map((column) => makeCell(byColumn.get(column) ?? [], measure))
}

function computeBodyMinMax(rows: PivotRow[], hasColumns: boolean): { min: number; max: number } {
  const values: number[] = []
  for (const row of rows) {
    const leaves = row.children.length > 0 ? row.children : [row]
    for (const leaf of leaves) {
      if (hasColumns) {
        for (const cell of leaf.cells) {
          if (cell.value != null) {
            values.push(cell.value)
          }
        }
      } else if (leaf.total.value != null) {
        values.push(leaf.total.value)
      }
    }
  }
  if (values.length === 0) {
    return { min: 0, max: 0 }
  }
  return { min: Math.min(...values), max: Math.max(...values) }
}

export function buildPivot(
  view: { students: Student[]; runs: Run[] },
  rowFields: PivotField[],
  columnField: PivotField | null,
  measure: PivotMeasure,
): PivotTable {
  const records = buildPivotRecords(view)
  const columnBuckets = columnField ? groupByField(records, columnField) : []
  const columns = columnBuckets.map((bucket) => bucket.label)
  const totals = columnBuckets.map((bucket) => makeCell(bucket.records, measure))
  const grandTotal = makeCell(records, measure)

  const activeRowFields = rowFields.slice(0, 2)
  if (activeRowFields.length === 0) {
    return { columns, rows: [], totals, grandTotal, min: 0, max: 0 }
  }

  const primaryField = activeRowFields[0]
  const secondaryField = activeRowFields[1] ?? null
  const primaryBuckets = groupByField(records, primaryField)

  const rows: PivotRow[] = primaryBuckets.map((bucket) => {
    const children: PivotRow[] = secondaryField
      ? groupByField(bucket.records, secondaryField).map((childBucket) => ({
          key: `${bucket.label}\0${childBucket.label}`,
          label: childBucket.label,
          depth: 1,
          cells: buildRowCells(childBucket.records, columnField, columns, measure),
          total: makeCell(childBucket.records, measure),
          children: [],
        }))
      : []

    return {
      key: bucket.label,
      label: bucket.label,
      depth: 0,
      cells: buildRowCells(bucket.records, columnField, columns, measure),
      total: makeCell(bucket.records, measure),
      children,
    }
  })

  const { min, max } = computeBodyMinMax(rows, columns.length > 0)
  return { columns, rows, totals, grandTotal, min, max }
}

function rowSortValue(row: PivotRow, columns: string[], key: string): string | number | null {
  if (key === "__row__") {
    return row.label
  }
  if (key === "__total__") {
    return row.total.value
  }
  const index = columns.indexOf(key)
  return index >= 0 ? (row.cells[index]?.value ?? null) : null
}

export function nextPivotSort(key: string, current: PivotSort | null): PivotSort | null {
  const first = key === "__row__" ? "asc" : "desc"
  if (current?.key !== key) {
    return { key, direction: first }
  }
  const second = first === "asc" ? "desc" : "asc"
  return current.direction === first ? { key, direction: second } : null
}

export function sortPivotRows(
  rows: readonly PivotRow[],
  columns: string[],
  sort: PivotSort | null,
): PivotRow[] {
  if (!sort) {
    return rows.slice()
  }
  const direction = sort.direction === "asc" ? 1 : -1
  const compare = (first: PivotRow, second: PivotRow, firstIndex: number, secondIndex: number) => {
    const a = rowSortValue(first, columns, sort.key)
    const b = rowSortValue(second, columns, sort.key)
    const aMissing = a == null || (typeof a === "number" && Number.isNaN(a))
    const bMissing = b == null || (typeof b === "number" && Number.isNaN(b))
    if (aMissing && bMissing) {
      return firstIndex - secondIndex
    }
    if (aMissing || a == null) {
      return 1
    }
    if (bMissing || b == null) {
      return -1
    }
    const order = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b))
    return order !== 0 ? order * direction : firstIndex - secondIndex
  }

  return rows
    .map((row, index) => ({
      row: row.children.length > 0 ? { ...row, children: sortPivotRows(row.children, columns, sort) } : row,
      index,
    }))
    .sort((first, second) => compare(first.row, second.row, first.index, second.index))
    .map((entry) => entry.row)
}

export function formatPivotValue(value: number | null, measure: PivotMeasure): string {
  if (value == null) {
    return "–"
  }
  if (isCountMeasure(measure)) {
    return formatNumber(value, 0)
  }
  if (isPercentMeasure(measure)) {
    return formatPercent(value)
  }
  return formatNumber(value, 1)
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

function formatCsvCell(value: number | null, measure: PivotMeasure): string {
  return value == null ? "" : formatPivotValue(value, measure)
}

export function pivotToCsv(table: PivotTable, measure: PivotMeasure): string {
  if (table.rows.length === 0) {
    return ""
  }
  const hasColumns = table.columns.length > 0
  const lines: string[] = []
  const header = hasColumns ? [measure, ...table.columns, "Total"] : ["", measure]
  lines.push(header.map(csvEscape).join(","))

  const pushRow = (label: string, row: PivotRow) => {
    const cells = hasColumns
      ? [
          label,
          ...row.cells.map((cell) => formatCsvCell(cell.value, measure)),
          formatCsvCell(row.total.value, measure),
        ]
      : [label, formatCsvCell(row.total.value, measure)]
    lines.push(cells.map(csvEscape).join(","))
  }

  for (const row of table.rows) {
    pushRow(row.label, row)
    for (const child of row.children) {
      pushRow(`  ${child.label}`, child)
    }
  }

  const totalRow = hasColumns
    ? [
        "Total",
        ...table.totals.map((cell) => formatCsvCell(cell.value, measure)),
        formatCsvCell(table.grandTotal.value, measure),
      ]
    : ["Total", formatCsvCell(table.grandTotal.value, measure)]
  lines.push(totalRow.map(csvEscape).join(","))

  return lines.join("\n")
}
