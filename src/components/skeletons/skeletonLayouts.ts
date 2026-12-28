import type { PageKey } from "@/types"

export type SkeletonBody = "kpi" | "person" | "columns" | "bars" | "donut" | "rows" | "cells"

export interface SkeletonCell {
  body: SkeletonBody
  count?: number
  className?: string
}

export interface SkeletonRow {
  /** grid of the row, same columns as the real page */
  className: string
  cells: SkeletonCell[]
}

const repeat = (count: number, cell: SkeletonCell): SkeletonCell[] =>
  Array.from({ length: count }, () => cell)

const KPI_ROW: SkeletonRow = {
  className: "grid-cols-2 md:grid-cols-3 xl:grid-cols-6",
  cells: repeat(6, { body: "kpi" }),
}

/** Pages without a bar under the title. */
export const PAGES_WITHOUT_BAR: PageKey[] = ["profile", "assistant"]

/** The shape of each page: change it together with the grid of the page. */
export const SKELETON_LAYOUTS: Record<PageKey, SkeletonRow[]> = {
  overview: [
    KPI_ROW,
    {
      className: "md:grid-cols-5",
      cells: [
        { body: "bars", count: 6, className: "md:col-span-3" },
        { body: "rows", count: 6, className: "md:col-span-2" },
      ],
    },
    {
      className: "h-80 md:grid-cols-2 xl:grid-cols-3",
      cells: [{ body: "donut" }, { body: "columns", count: 4 }, { body: "bars", count: 4 }],
    },
  ],
  issues: [
    { className: "grid-cols-3", cells: repeat(3, { body: "kpi" }) },
    { className: "", cells: [{ body: "rows", count: 2 }] },
    { className: "", cells: [{ body: "rows", count: 9 }] },
  ],
  students: [
    {
      className: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
      cells: repeat(30, { body: "person" }),
    },
  ],
  profile: [
    { className: "md:grid-cols-[minmax(0,1fr)_300px]", cells: [{ body: "person" }, { body: "person" }] },
    {
      className: "flex-1 md:grid-cols-[280px_minmax(0,1fr)]",
      cells: [
        { body: "bars", count: 8 },
        { body: "rows", count: 10 },
      ],
    },
  ],
  talent: [
    {
      className: "flex-1 md:grid-cols-[minmax(0,1fr)_320px]",
      cells: [
        { body: "rows", count: 14 },
        { body: "rows", count: 9 },
      ],
    },
  ],
  compare: [
    { className: "md:grid-cols-3", cells: repeat(3, { body: "person" }) },
    { className: "h-80", cells: [{ body: "columns", count: 12 }] },
    { className: "", cells: [{ body: "rows", count: 10 }] },
  ],
  scenarios: [
    {
      className: "flex-1 md:grid-cols-[380px_minmax(0,1fr)]",
      cells: [
        { body: "rows", count: 12 },
        { body: "rows", count: 9 },
      ],
    },
  ],
  teams: [
    {
      className: "h-128 md:grid-cols-[minmax(260px,1fr)_minmax(0,4fr)]",
      cells: [
        { body: "rows", count: 9 },
        { body: "columns", count: 8 },
      ],
    },
    { className: "", cells: [{ body: "cells", count: 54 }] },
  ],
  pipeline: [
    { className: "flex-1 grid-cols-2 lg:grid-cols-4", cells: repeat(4, { body: "rows", count: 5 }) },
    {
      className: "flex-1 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]",
      cells: [
        { body: "bars", count: 6 },
        { body: "rows", count: 5 },
      ],
    },
  ],
  explore: [
    { className: "", cells: [{ body: "bars", count: 2 }] },
    {
      className: "flex-1 md:grid-cols-[minmax(0,1fr)_320px]",
      cells: [
        { body: "cells", count: 48 },
        { body: "rows", count: 9 },
      ],
    },
  ],
  assistant: [
    {
      className: "flex-1 md:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]",
      cells: [
        { body: "rows", count: 3 },
        { body: "rows", count: 6 },
      ],
    },
  ],
  trust: [KPI_ROW, { className: "", cells: [{ body: "rows", count: 12 }] }],
}
