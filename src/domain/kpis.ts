import { snapshot } from "@/data"
import type { Student } from "@/types"
import { PM_KPIS } from "./pm"
import { average } from "./scoring"
import { kpiScore } from "./students"

export interface KpiAverage {
  code: string
  name: string
  definition: string
  aiRated: boolean
  average: number
  count: number
}

export function kpiAverages(students: Student[]): KpiAverage[] {
  const rows: KpiAverage[] = []
  for (const [code, definition] of Object.entries(snapshot.kpis)) {
    if (PM_KPIS.includes(code)) continue
    const values = students
      .map((student) => kpiScore(student, code))
      .filter((value): value is number => value != null)
    const avg = average(values)
    if (avg == null) continue
    rows.push({
      code,
      name: definition.name,
      definition: definition.definition,
      aiRated: definition.aiRated,
      average: avg,
      count: values.length,
    })
  }
  return rows.sort((first, second) => first.average - second.average || first.code.localeCompare(second.code))
}
