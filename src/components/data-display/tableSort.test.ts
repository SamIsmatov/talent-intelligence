import { describe, expect, it } from "vitest"
import type { DataColumn } from "./dataColumn"
import { nextSort, sortRows } from "./tableSort"

interface Row {
  id: string
  name: string | null
  score: number | null
}

const COLUMNS: DataColumn<Row>[] = [
  {
    key: "name",
    header: "Name",
    cell: (row) => row.name,
    sortValue: (row) => row.name,
  },
  {
    key: "score",
    header: "Score",
    align: "right",
    cell: (row) => row.score,
    sortValue: (row) => row.score,
  },
  {
    key: "customFirst",
    header: "Custom",
    align: "right",
    sortFirst: "asc",
    cell: (row) => row.score,
    sortValue: (row) => row.score,
  },
  {
    key: "plain",
    header: "Plain",
    cell: (row) => row.id,
  },
]

const ROWS: Row[] = [
  { id: "1", name: "Charlie", score: 70 },
  { id: "2", name: null, score: null },
  { id: "3", name: "alice", score: 90 },
  { id: "4", name: "Bob", score: 70 },
  { id: "5", name: "dave", score: null },
]

describe("sortRows", () => {
  it("returns a shallow copy in original order when sort is null", () => {
    const result = sortRows(ROWS, COLUMNS, null)
    expect(result).toEqual(ROWS)
    expect(result).not.toBe(ROWS)
  })

  it("returns original order when column key is missing or has no sortValue", () => {
    expect(sortRows(ROWS, COLUMNS, { key: "missing", direction: "asc" })).toEqual(ROWS)
    expect(sortRows(ROWS, COLUMNS, { key: "plain", direction: "desc" })).toEqual(ROWS)
  })

  it("sorts numbers ascending and descending with null always last", () => {
    const asc = sortRows(ROWS, COLUMNS, { key: "score", direction: "asc" })
    expect(asc.map((row) => row.id)).toEqual(["1", "4", "3", "2", "5"])

    const desc = sortRows(ROWS, COLUMNS, { key: "score", direction: "desc" })
    expect(desc.map((row) => row.id)).toEqual(["3", "1", "4", "2", "5"])
  })

  it("sorts strings with localeCompare and keeps null last in both directions", () => {
    const asc = sortRows(ROWS, COLUMNS, { key: "name", direction: "asc" })
    expect(asc.map((row) => row.id)).toEqual(["3", "4", "1", "5", "2"])

    const desc = sortRows(ROWS, COLUMNS, { key: "name", direction: "desc" })
    expect(desc.map((row) => row.id)).toEqual(["5", "1", "4", "3", "2"])
  })

  it("is stable for equal values and multiple nulls", () => {
    const ties: Row[] = [
      { id: "a", name: "Same", score: 80 },
      { id: "b", name: null, score: null },
      { id: "c", name: "Same", score: 80 },
      { id: "d", name: null, score: Number.NaN },
    ]

    expect(sortRows(ties, COLUMNS, { key: "score", direction: "asc" }).map((row) => row.id)).toEqual([
      "a",
      "c",
      "b",
      "d",
    ])
    expect(sortRows(ties, COLUMNS, { key: "score", direction: "desc" }).map((row) => row.id)).toEqual([
      "a",
      "c",
      "b",
      "d",
    ])
  })
})

describe("nextSort", () => {
  it("cycles asc -> desc -> null for left-aligned columns", () => {
    const col = COLUMNS[0]
    const first = nextSort(col, null)
    expect(first).toEqual({ key: "name", direction: "asc" })
    const second = nextSort(col, first)
    expect(second).toEqual({ key: "name", direction: "desc" })
    const third = nextSort(col, second)
    expect(third).toBeNull()
  })

  it("cycles desc -> asc -> null for right-aligned columns", () => {
    const col = COLUMNS[1]
    const first = nextSort(col, null)
    expect(first).toEqual({ key: "score", direction: "desc" })
    const second = nextSort(col, first)
    expect(second).toEqual({ key: "score", direction: "asc" })
    const third = nextSort(col, second)
    expect(third).toBeNull()
  })

  it("respects explicit sortFirst and resets cycle when switching columns", () => {
    const customCol = COLUMNS[2]
    const nameCol = COLUMNS[0]
    const first = nextSort(customCol, null)
    expect(first).toEqual({ key: "customFirst", direction: "asc" })
    expect(nextSort(nameCol, first)).toEqual({ key: "name", direction: "asc" })
  })
})
