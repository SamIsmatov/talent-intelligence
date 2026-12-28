import { runsByCode } from "@/data"
import type { Student, StudentRun } from "@/types"
import { runStatusLabel, runTitle } from "./runs"
import { average } from "./scoring"
import { roleLabel } from "./students"

export const PM_KPIS: string[] = ["P1", "P2", "P3", "P4"]

export function pmRuns(student: Student): StudentRun[] {
  return student.history.filter((entry) => entry.role.startsWith("pm"))
}

export function pmScore(run: StudentRun): number | null {
  return average(Object.values(run.pmScores ?? {}))
}

export function pmAverage(student: Student): number | null {
  return average(pmRuns(student).map(pmScore))
}

export function pmSummary(student: Student): string {
  const runs = pmRuns(student)
  if (runs.length === 0) {
    return ""
  }
  const details = runs.map((entry) => {
    const liveRun = runsByCode[entry.runCode]
    const statusText = entry.completed ? "completed" : liveRun ? runStatusLabel(liveRun) : entry.status
    return `${runTitle(entry.runCode)} (${roleLabel(entry.role)}, ${statusText})`
  })
  return `Project manager in: ${details.join("; ")}`
}
