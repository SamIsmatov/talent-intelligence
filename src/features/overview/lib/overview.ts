import type { CategoryBarDatum } from "@/components/charts/CategoryBarChart"
import type { DonutDatum } from "@/components/charts/DonutChart"
import type { SeriesBarDatum, SeriesBarDefinition } from "@/components/charts/SeriesBarChart"
import type { ScheduleInfo } from "@/components/visuals/ScheduleRow"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { findIssues, type Issue } from "@/domain/issues"
import { readinessGaps } from "@/domain/readiness"
import { ALL_TEAMS, RUN_STATUS_ORDER, runStatusLabel } from "@/domain/runs"
import { schedule } from "@/domain/schedule"
import { average, SKILL_GROUPS } from "@/domain/scoring"
import { hasEvidence, isActive, READINESS_ORDER } from "@/domain/students"
import { formatNumber, parseDay, plural } from "@/lib/format"
import { READINESS_TONE, RUN_STATUS_TONE } from "@/lib/tones"
import type { Filters, IssueSeverity, Run, RunStatusLabel, Student, Tone } from "@/types"

const MAX_READINESS_GAPS = 6
const MAX_TOOLTIP_NAMES = 8
const TOP_ISSUES_LIMIT = 6

export interface OverviewTotals {
  students: Student[]
  runs: Run[]
  studentCount: number
  allStudentCount: number
  activeCount: number
  notActiveCount: number
  teamCount: number
  allTeamCount: number
  runCount: number
  runningCount: number
  completedCount: number
  unverifiedDemoCount: number
  assessedCount: number
  unassessedCount: number
  averageScore: number | null
  proficientCount: number
  labCompletedCount: number
}

export interface OverviewTopIssues {
  totalCount: number
  topIssues: Issue[]
}

export interface RunningScenarioRow {
  run: Run
  schedule: ScheduleInfo
}

export interface RunsByProjectChartData {
  data: SeriesBarDatum[]
  series: SeriesBarDefinition[]
}

export const OVERVIEW_STATIC_NOTES: string[] = [
  `Proficient requires overall 75+, Technical 70+, passing Easy, Medium, and Hard (${snapshot.passMark}+ each), and no open blocker. “What holds students back” counts assessed, not-yet-proficient students missing each rule.`,
  "Running scenarios compare ticket progress against elapsed time (vertical mark; ±10 points marks Ahead or Behind). Needs action ranks open issues by severity and affected students.",
  "Active means in a running scenario now. A student who switched teams is counted once, under the team of their latest scenario; scenario charts count each run.",
  "The reporting period keeps students and scenarios whose dates overlap it. With a filter on, totals show “/ the full number”.",
  "Skill groups with the same score for every assessed student are marked “same for all” and say nothing about differences.",
]

export const TEAM_ACTIVITY_SERIES: SeriesBarDefinition[] = [
  { key: "active", label: "Active", tone: "info" },
  { key: "inactive", label: "Not active", tone: "neutral" },
]

const STATUS_SERIES_KEY: Record<RunStatusLabel, string> = {
  Planned: "planned",
  Running: "running",
  Completed: "completed",
  "On Hold": "onHold",
}

const SCORE_BANDS: { label: string; min: number; max: number; tone: Tone }[] = [
  { label: "Under 50", min: 0, max: 50, tone: "danger" },
  { label: "50–64", min: 50, max: 65, tone: "warning" },
  { label: "65–74", min: 65, max: 75, tone: "info" },
  { label: "75+", min: 75, max: 101, tone: "success" },
]

const SEVERITY_TONE: Record<IssueSeverity, Tone> = {
  Blocker: "danger",
  Warning: "warning",
  Info: "info",
}

export function issueSeverityTone(severity: IssueSeverity): Tone {
  return SEVERITY_TONE[severity]
}

function assessedStudents(students: Student[]): Student[] {
  return students.filter((student) => hasEvidence(student) && student.overall != null)
}

function sortRunningRuns(runs: Run[]): Run[] {
  return runs
    .filter((run) => run.status === "active")
    .sort((first, second) => parseDay(first.end).getTime() - parseDay(second.end).getTime())
}

export function overviewTotals(filters: Filters): OverviewTotals {
  const { students, runs, demoScenarios } = filterView(filters)
  const assessed = assessedStudents(students)
  const activeCount = students.filter(isActive).length
  const countRunStatus = (status: RunStatusLabel) =>
    runs.filter((run) => runStatusLabel(run) === status).length

  return {
    students,
    runs,
    studentCount: students.length,
    allStudentCount: snapshot.students.length,
    activeCount,
    notActiveCount: students.length - activeCount,
    teamCount: new Set(students.map((student) => student.currentTeam)).size,
    allTeamCount: ALL_TEAMS.length,
    runCount: runs.length,
    runningCount: countRunStatus("Running"),
    completedCount: countRunStatus("Completed"),
    unverifiedDemoCount: demoScenarios.filter((scenario) => scenario.relation === "unverified").length,
    assessedCount: assessed.length,
    unassessedCount: students.length - assessed.length,
    averageScore: average(assessed.map((student) => student.overall)),
    proficientCount: students.filter((student) => student.readiness === "Proficient").length,
    labCompletedCount: students.filter((student) => student.labCompleted).length,
  }
}

export function overviewTopIssues(
  filters: Filters,
  students: Student[],
  runs: Run[],
  isFiltered: boolean,
): OverviewTopIssues {
  const studentIds = new Set(students.map((student) => student.id))
  const runCodes = new Set(runs.map((run) => run.code))
  const teamCodes = new Set([
    ...students.map((student) => student.currentTeam),
    ...runs.map((run) => run.teamCode),
  ])

  const matching = findIssues(filters).filter((issue) => {
    if (issue.runCode != null && !runCodes.has(issue.runCode)) {
      return false
    }
    if (issue.students.length > 0 && !issue.students.some((student) => studentIds.has(student.id))) {
      return false
    }
    if (issue.runCode == null && issue.students.length === 0) {
      if (issue.teamCode != null) {
        return teamCodes.has(issue.teamCode)
      }
      return !isFiltered
    }
    return true
  })

  return {
    totalCount: matching.length,
    topIssues: matching.slice(0, TOP_ISSUES_LIMIT),
  }
}

export function readinessChartData(students: Student[]): DonutDatum[] {
  return READINESS_ORDER.map((readiness) => ({
    label: readiness,
    value: students.filter((student) => student.readiness === readiness).length,
    tone: READINESS_TONE[readiness],
  })).filter((item) => item.value > 0)
}

export function scoreBandsChartData(students: Student[]): CategoryBarDatum[] {
  const assessed = assessedStudents(students)
  if (assessed.length === 0) {
    return []
  }
  return SCORE_BANDS.map((band) => ({
    label: band.label,
    value: assessed.filter(
      (student) => student.overall != null && student.overall >= band.min && student.overall < band.max,
    ).length,
    tone: band.tone,
  }))
}

export function skillGroupsChartData(students: Student[]): CategoryBarDatum[] {
  const assessed = assessedStudents(students)
  return SKILL_GROUPS.map((group) => {
    const values = assessed
      .map((student) => student.groups[group])
      .filter((value): value is number => value != null)
    const avg = average(values)
    const isFlat = values.length > 1 && Math.min(...values) === Math.max(...values)
    const tone: Tone = avg == null || isFlat ? "neutral" : avg < 50 ? "danger" : "info"
    const tooltip =
      avg == null
        ? "not assessed"
        : `${formatNumber(avg, 1)}${isFlat ? " · same score for every assessed student" : ""}`

    const baseLabel = `${group} (${snapshot.weights[group]}%)`
    return {
      label: baseLabel,
      value: avg,
      tone,
      tooltip,
    }
  })
}

export function readinessGapsChartData(students: Student[]): CategoryBarDatum[] {
  return readinessGaps(students)
    .slice(0, MAX_READINESS_GAPS)
    .map((gap) => {
      const shownNames = gap.students.slice(0, MAX_TOOLTIP_NAMES).map((student) => student.name)
      const hiddenCount = gap.students.length - shownNames.length
      const namesText =
        hiddenCount > 0 ? `${shownNames.join(", ")} +${hiddenCount} more` : shownNames.join(", ")
      return {
        label: gap.label,
        value: gap.count,
        tone: gap.label === "Open blocker" ? "danger" : "warning",
        tooltip: `${plural(gap.count, "student")}: ${namesText}`,
      }
    })
}

export function runningScenarioRows(runs: Run[]): RunningScenarioRow[] {
  return sortRunningRuns(runs).flatMap((run) => {
    const info = schedule(run)
    return info ? [{ run, schedule: info }] : []
  })
}

export function formatRunningScenarioNote(run: Run, info: ScheduleInfo): string {
  const parts = [info.note]
  if (run.daysLeft != null) {
    parts.push(`${plural(run.daysLeft, "day")} left`)
  }
  return parts.join(" · ")
}

export function studentsByTeamChartData(students: Student[]): SeriesBarDatum[] {
  const teams = [...new Set(students.map((student) => student.currentTeam))].sort()
  return teams.map((team) => {
    const teamStudents = students.filter((student) => student.currentTeam === team)
    const active = teamStudents.filter(isActive).length
    return {
      label: team,
      values: {
        active,
        inactive: teamStudents.length - active,
      },
    }
  })
}

export function runsByProjectChartData(runs: Run[]): RunsByProjectChartData {
  const activeStatuses = RUN_STATUS_ORDER.filter((status) =>
    runs.some((run) => runStatusLabel(run) === status),
  )
  const series: SeriesBarDefinition[] = activeStatuses.map((status) => ({
    key: STATUS_SERIES_KEY[status],
    label: status,
    tone: RUN_STATUS_TONE[status],
  }))
  const projects = [...new Set(runs.map((run) => run.project))].sort()
  const data: SeriesBarDatum[] = projects.map((project) => ({
    label: project,
    values: Object.fromEntries(
      activeStatuses.map((status) => [
        STATUS_SERIES_KEY[status],
        runs.filter((run) => run.project === project && runStatusLabel(run) === status).length,
      ]),
    ),
  }))

  return { data, series }
}

export function overviewPageData(filters: Filters, isFiltered: boolean) {
  const totals = overviewTotals(filters)
  return {
    totals,
    topIssues: overviewTopIssues(filters, totals.students, totals.runs, isFiltered),
    readiness: readinessChartData(totals.students),
    scoreBands: scoreBandsChartData(totals.students),
    skillGroups: skillGroupsChartData(totals.students),
    readinessGaps: readinessGapsChartData(totals.students),
    runningScenarios: runningScenarioRows(totals.runs),
    studentsByTeam: studentsByTeamChartData(totals.students),
    runsByProject: runsByProjectChartData(totals.runs),
  }
}
