import { runsByCode } from "@/data"
import type { Student, Tone } from "@/types"
import { runTitle } from "./runs"
import { runResult } from "./scoring"
import { historyNewestFirst, participation } from "./students"

export interface ScenarioProgress {
  runCode: string
  title: string
  teamCode: string
  status: { label: string; tone: Tone }
  sprints: { sprint: number; index: number | null }[]
  change: number | null
}

export function scenarioProgress(student: Student): ScenarioProgress[] {
  return [...historyNewestFirst(student)].reverse().map((entry) => {
    const sprints = [...entry.sprints].sort((first, second) => first.sprint - second.sprint)
    const scored = sprints.filter((item): item is { sprint: number; index: number } => item.index != null)
    const change =
      scored.length >= 2 ? Number((scored[scored.length - 1].index - scored[0].index).toFixed(1)) : null
    return {
      runCode: entry.runCode,
      title: runTitle(entry.runCode),
      teamCode: runsByCode[entry.runCode]?.teamCode ?? "",
      status: entry.completed ? runResult(entry) : participation(entry),
      sprints,
      change,
    }
  })
}
