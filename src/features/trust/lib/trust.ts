import { snapshot } from "@/data"
import { runTitle } from "@/domain/runs"
import { SKILL_GROUPS } from "@/domain/scoring"
import { SNAPSHOT_TIME } from "@/domain/time"
import { formatAge, parseDay } from "@/lib/format"
import type { Run, Student, Tone } from "@/types"

const MAX_TEAM = 6

export type TrustTab = "gaps" | "runs" | "sources"

export const TRUST_TABS_ORDER: TrustTab[] = ["gaps", "runs", "sources"]

export const SOURCE_STATUS_ORDER: Record<string, number> = {
  failed: 0,
  stale: 1,
  ok: 2,
}

export interface TrustKpiItem {
  key: string
  label: string
  value: string | number
  total?: number
  note: string
  tone: Tone
}

export interface TrustTotals {
  kpis: TrustKpiItem[]
  badSourceCount: number
}

export interface StudentGapRow {
  student: Student
  blocking: string[]
  thinner: string[]
  information: string[]
}

export interface TrustCheck {
  label: string
  tone: Tone
  title?: string
  sortKey: number | null
}

export interface RunCheckRow {
  run: Run
  members: TrustCheck
  assessment: TrustCheck
  individualMarks: TrustCheck
  kpiIndex: TrustCheck
  unassignedTickets: TrustCheck
}

export const TRUST_TAB_INFO: Record<TrustTab, string> = {
  gaps: "Missing evidence, not poor performance. Red blocks a decision. Amber: the score rests on less evidence.",
  runs: "One facilitator per scenario assesses the team and marks every student. A scenario is only complete with that.",
  sources: "Last load of each source. A failed source keeps its old data. Filters do not change this list.",
}

export const TRUST_TAB_TITLES: Record<TrustTab, string> = {
  gaps: "Student gaps",
  runs: "Scenario checks",
  sources: "Data sources",
}

export const TRUST_NOTES: string[] = [
  "Red = blocks a decision (a completed scenario without the facilitator's assessment does not count toward the lab). Amber = less evidence than intended, e.g. a mark still pending. Grey = information only.",
  `Members counts everyone who joined the scenario, including anyone who left; a team has at most ${MAX_TEAM}.`,
  "Mentor evaluations are not collected yet, so Problem solving rests on KPIs alone.",
  "A source marked failed keeps its previous data; numbers from it may be older than the snapshot time.",
  "Unassigned tickets still count for the team, but the work credits no student, so it is missing from their experience and KPIs.",
]

export function resolveTrustTab(value: string): TrustTab {
  if (value === "runs" || value === "sources") {
    return value
  }
  return "gaps"
}

export function sourceStatusTone(status: string): Tone {
  if (status === "ok") return "success"
  if (status === "failed") return "danger"
  return "warning"
}

export function formatTrustFilterSummary(
  studentCount: number,
  totalStudents: number,
  runCount: number,
  totalRuns: number,
): string {
  return `${studentCount} of ${totalStudents} students · ${runCount} of ${totalRuns} runs`
}

function assessedRunCodeSet(students: Student[]): Set<string> {
  return new Set(
    students.flatMap((student) =>
      student.history.filter((entry) => entry.assessed).map((entry) => entry.runCode),
    ),
  )
}

function gapWarningTone(missingCount: number): Tone {
  return missingCount > 0 ? "warning" : "success"
}

export function trustTotals(students: Student[], runs: Run[]): TrustTotals {
  const sources = snapshot.sources
  const badSources = sources.filter((source) => source.status !== "ok")
  const visibleRunCodes = new Set(runs.map((run) => run.code))
  const liveRuns = runs.filter((run) => run.status !== "planned")
  const assessedRuns = assessedRunCodeSet(students)
  const completedRuns = liveRuns.filter((run) => run.status === "completed")
  const assessedCompletedCount = completedRuns.filter((run) => assessedRuns.has(run.code)).length
  const completedMemberships = students.flatMap((student) =>
    student.history
      .filter((entry) => entry.completed && visibleRunCodes.has(entry.runCode))
      .map((entry) => ({ student, runCode: entry.runCode })),
  )
  const markedCount = completedMemberships.filter(
    ({ student, runCode }) => student.facilitatorMarks[runCode] != null,
  ).length
  const fullCoverageCount = students.filter((student) => student.coverage >= 1).length
  const unassignedCount = liveRuns
    .filter((run) => run.status !== "completed")
    .reduce((sum, run) => sum + run.unassignedTicketCount, 0)

  const kpis: TrustKpiItem[] = [
    {
      key: "sources",
      label: "Data sources",
      value: sources.length - badSources.length,
      total: sources.length,
      note:
        badSources.length > 0
          ? `not OK: ${badSources.map((source) => source.name).join(", ")}`
          : "all loaded OK",
      tone: badSources.length > 0 ? "danger" : "success",
    },
    {
      key: "kpi-compute",
      label: "KPI scores computed",
      value: formatAge(snapshot.kpiComputedAt, SNAPSHOT_TIME) ?? "–",
      note: `board snapshot ${formatAge(snapshot.boardSnapshotAt, SNAPSHOT_TIME) ?? "–"}`,
      tone: "info",
    },
    {
      key: "assessments",
      label: "Facilitator assessments",
      value: assessedCompletedCount,
      total: completedRuns.length,
      note: "completed scenarios assessed · needed for completion",
      tone: gapWarningTone(completedRuns.length - assessedCompletedCount),
    },
    {
      key: "marks",
      label: "Individual marks",
      value: markedCount,
      total: completedMemberships.length,
      note: "per student per completed scenario · missing = index only",
      tone: gapWarningTone(completedMemberships.length - markedCount),
    },
    {
      key: "coverage",
      label: "Full skill evidence",
      value: fullCoverageCount,
      total: students.length,
      note: "students with data in every weighted group",
      tone: gapWarningTone(students.length - fullCoverageCount),
    },
    {
      key: "unassigned",
      label: "Unassigned tickets",
      value: unassignedCount,
      note: "on running scenarios · their work credits nobody",
      tone: gapWarningTone(unassignedCount),
    },
  ]

  return { kpis, badSourceCount: badSources.length }
}

export function findStudentGaps(students: Student[], runs: Run[]): StudentGapRow[] {
  const visibleRunCodes = new Set(runs.map((run) => run.code))

  return students
    .map((student): StudentGapRow => {
      const blocking: string[] = []
      const thinner: string[] = []
      const information: string[] = []
      const visibleHistory = student.history.filter((entry) => visibleRunCodes.has(entry.runCode))

      for (const entry of visibleHistory) {
        if (entry.completed && !entry.assessed) {
          blocking.push(`Waiting for assessment: ${runTitle(entry.runCode)}`)
        }
        if (entry.completed && entry.assessed && student.facilitatorMarks[entry.runCode] == null) {
          thinner.push(`Mark pending: ${runTitle(entry.runCode)}`)
        }
      }

      if (!student.history.some((entry) => entry.completed)) {
        information.push("No completed scenario yet")
      } else {
        const missingGroups = SKILL_GROUPS.filter((group) => student.groups[group] == null)
        if (missingGroups.length > 0) {
          thinner.push(`No data: ${missingGroups.join(", ")}`)
        }
      }

      for (const entry of visibleHistory) {
        if (!entry.memberAtEnd) {
          information.push(`Left ${runTitle(entry.runCode)} early`)
        }
      }

      if (!student.email) {
        information.push("No email")
      }

      return { student, blocking, thinner, information }
    })
    .filter((row) => row.blocking.length > 0 || row.thinner.length > 0 || row.information.length > 0)
    .sort((first, second) => {
      const blockingDiff = second.blocking.length - first.blocking.length
      if (blockingDiff !== 0) return blockingDiff
      const firstTotal = first.blocking.length + first.thinner.length + first.information.length
      const secondTotal = second.blocking.length + second.thinner.length + second.information.length
      const totalDiff = secondTotal - firstTotal
      if (totalDiff !== 0) return totalDiff
      return first.student.name.localeCompare(second.student.name)
    })
}

export function checkRuns(students: Student[], runs: Run[]): RunCheckRow[] {
  const assessedRuns = assessedRunCodeSet(students)
  const liveRuns = runs
    .filter((run) => run.status !== "planned")
    .sort((first, second) => parseDay(second.start).getTime() - parseDay(first.start).getTime())

  return liveRuns.map((run): RunCheckRow => {
    const done = run.status === "completed"
    const memberCount = students.filter((student) =>
      student.history.some((entry) => entry.runCode === run.code),
    ).length
    const completedMembers = students.filter((student) =>
      student.history.some((entry) => entry.runCode === run.code && entry.completed),
    )
    const markedCount = completedMembers.filter(
      (student) => student.facilitatorMarks[run.code] != null,
    ).length

    const members: TrustCheck =
      memberCount > MAX_TEAM
        ? {
            tone: "danger",
            label: String(memberCount),
            title: `Above the ${MAX_TEAM}-member limit`,
            sortKey: memberCount,
          }
        : { tone: "success", label: String(memberCount), sortKey: memberCount }

    const assessment: TrustCheck = assessedRuns.has(run.code)
      ? { tone: "success", label: "final", sortKey: 2 }
      : done
        ? {
            tone: "danger",
            label: "missing",
            title: "Completion does not count until the facilitator assesses this scenario",
            sortKey: 0,
          }
        : { tone: "neutral", label: "after end", sortKey: 1 }

    const individualMarks: TrustCheck = !done
      ? { tone: "neutral", label: "after end", sortKey: null }
      : completedMembers.length === 0
        ? { tone: "neutral", label: "–", sortKey: null }
        : {
            tone:
              markedCount === completedMembers.length ? "success" : markedCount > 0 ? "warning" : "danger",
            label: `${markedCount} / ${completedMembers.length}`,
            title: "Students marked by the facilitator",
            sortKey: markedCount / completedMembers.length,
          }

    const kpiIndex: TrustCheck =
      run.kpiIndex != null
        ? { tone: "success", label: "computed", sortKey: 1 }
        : { tone: "warning", label: "none yet", sortKey: 0 }

    const unassignedTickets: TrustCheck =
      run.ticketCount > 0
        ? {
            tone: run.unassignedTicketCount > 0 ? (done ? "warning" : "danger") : "success",
            label: `${run.unassignedTicketCount} of ${run.ticketCount}`,
            title: "Board tickets without an assignee",
            sortKey: run.unassignedTicketCount,
          }
        : { tone: "neutral", label: "–", sortKey: null }

    return {
      run,
      members,
      assessment,
      individualMarks,
      kpiIndex,
      unassignedTickets,
    }
  })
}
