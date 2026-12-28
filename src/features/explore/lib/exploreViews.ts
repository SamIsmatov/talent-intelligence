import type { PivotField, PivotMeasure } from "@/domain/pivot"

export interface ExploreView {
  id: string
  label: string
  rows: PivotField[]
  column: PivotField | null
  measure: PivotMeasure
}

export const CUSTOM_VIEW = "custom"

export const EXPLORE_VIEWS: ExploreView[] = [
  {
    id: "kpi",
    label: "KPI index by project and difficulty",
    rows: ["Project"],
    column: "Difficulty",
    measure: "KPI index",
  },
  {
    id: "pass",
    label: "Pass rate by team and difficulty",
    rows: ["Team"],
    column: "Difficulty",
    measure: "Pass rate",
  },
  {
    id: "readiness",
    label: "Students by readiness and team",
    rows: ["Readiness"],
    column: "Team",
    measure: "Students",
  },
  {
    id: "technical",
    label: "Technical by project, role and difficulty",
    rows: ["Project", "Role"],
    column: "Difficulty",
    measure: "Technical",
  },
  {
    id: "attendance",
    label: "Attendance by team and month",
    rows: ["Team"],
    column: "Started",
    measure: "Attendance",
  },
]

export const EXPLORE_NOTES = [
  "Every value is calculated from one record per student and scenario in the filtered view.",
  "Averages and totals are taken over those records, not over other averages. Missing values are left out.",
  "Students and scenario runs are counted once, so a total can be lower than the sum of its cells.",
  "Pass rate covers completed scenarios that the facilitator has assessed.",
]

/** The ready-made view that matches the chosen fields, or "custom". */
export function matchingView(rows: PivotField[], column: PivotField | null, measure: PivotMeasure): string {
  const view = EXPLORE_VIEWS.find(
    (item) => item.rows.join() === rows.join() && item.column === column && item.measure === measure,
  )
  return view?.id ?? CUSTOM_VIEW
}
