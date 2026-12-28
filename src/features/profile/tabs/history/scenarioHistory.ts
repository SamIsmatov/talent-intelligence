import { runsByCode } from "@/data"
import { historyNewestFirst } from "@/domain/students"
import { parseDay } from "@/lib/format"
import type { Run, Student, StudentRun } from "@/types"

export interface ScenarioHistoryRow {
  entry: StudentRun
  run: Run | undefined
}

export function buildScenarioHistoryRows(student: Student): ScenarioHistoryRow[] {
  return historyNewestFirst(student).map((entry) => ({
    entry,
    run: runsByCode[entry.runCode],
  }))
}

export function runStartTime(run: Run | undefined): number | null {
  return run ? parseDay(run.start).getTime() : null
}
