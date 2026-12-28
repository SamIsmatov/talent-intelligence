import { runsByCode, snapshot } from "@/data"
import { parseDay } from "@/lib/format"
import type { FilterKey, Filters, RoleGroup, Run, ScoreRange, Student } from "@/types"
import { DEMO_SCENARIOS, type LinkedDemoScenario } from "./demo"
import { experienceOf } from "./experience"
import { pmRuns } from "./pm"
import { isRunAssessed, matchesProject, runStatusLabel } from "./runs"
import { categoryScore, nextStepKind } from "./scoring"
import { isActive } from "./students"

export const DEFAULT_FILTERS: Filters = {
  search: "",
  teams: [],
  projects: [],
  levels: [],
  statuses: [],
  from: "",
  to: "",
  assessment: "All",
  facilitatorScore: [0, 100],
  readiness: [],
  activity: "All",
  roles: [],
  experience: [],
  passedLevels: [],
  nextSteps: [],
  marks: "All",
  category: "Overall",
  score: [0, 100],
  coverage: [0, 100],
  severities: [],
  issueTypes: [],
  owners: [],
}

const RUN_FILTER_KEYS: FilterKey[] = [
  "teams",
  "projects",
  "levels",
  "statuses",
  "period",
  "assessment",
  "facilitatorScore",
]

const STUDENT_FILTER_KEYS: FilterKey[] = [
  "search",
  "readiness",
  "activity",
  "roles",
  "experience",
  "passedLevels",
  "nextSteps",
  "marks",
  "score",
  "coverage",
]

function isRangeSet(range: ScoreRange): boolean {
  return range[0] !== 0 || range[1] !== 100
}

function inRange(value: number | null, range: ScoreRange): boolean {
  if (!isRangeSet(range)) {
    return true
  }
  return value != null && value >= range[0] && value <= range[1]
}

function runMatchesFilters(run: Run, filters: Filters): boolean {
  if (filters.teams.length > 0 && !filters.teams.includes(run.teamCode)) {
    return false
  }
  if (!matchesProject(filters.projects, run.project)) {
    return false
  }
  if (filters.levels.length > 0 && !filters.levels.includes(run.level)) {
    return false
  }
  if (filters.statuses.length > 0 && !filters.statuses.includes(runStatusLabel(run))) {
    return false
  }
  if (filters.from && parseDay(run.end) < parseDay(filters.from)) {
    return false
  }
  if (filters.to && parseDay(run.start) > parseDay(filters.to)) {
    return false
  }
  if (filters.assessment === "Assessed" && !isRunAssessed(run.code)) {
    return false
  }
  if (filters.assessment === "Waiting" && (run.status !== "completed" || isRunAssessed(run.code))) {
    return false
  }
  return inRange(run.facilitatorScore, filters.facilitatorScore)
}

function studentMatchesRole(student: Student, role: RoleGroup): boolean {
  return role === "Project manager"
    ? pmRuns(student).length > 0
    : student.history.some((entry) => entry.role === "engineer")
}

function studentHasPendingMark(student: Student): boolean {
  return student.history.some(
    (entry) => entry.completed && entry.assessed && student.facilitatorMarks[entry.runCode] == null,
  )
}

function studentMatchesFilters(student: Student, filters: Filters, hasRunFilter: boolean): boolean {
  const searchQuery = filters.search.trim().toLowerCase()
  if (searchQuery && !student.name.toLowerCase().includes(searchQuery)) {
    return false
  }
  if (filters.readiness.length > 0 && !filters.readiness.includes(student.readiness)) {
    return false
  }
  if (filters.activity === "Active" && !isActive(student)) {
    return false
  }
  if (filters.activity === "Not active" && isActive(student)) {
    return false
  }
  if (filters.roles.length > 0 && !filters.roles.some((role) => studentMatchesRole(student, role))) {
    return false
  }
  if (filters.experience.length > 0) {
    const labels = experienceOf(student).map((item) => item.label)
    if (!filters.experience.some((label) => labels.includes(label))) {
      return false
    }
  }
  if (
    filters.passedLevels.length > 0 &&
    !filters.passedLevels.every((level) => student.passedLevels.includes(level))
  ) {
    return false
  }
  if (filters.nextSteps.length > 0 && !filters.nextSteps.includes(nextStepKind(student))) {
    return false
  }
  if (filters.marks !== "All") {
    const hasPending = studentHasPendingMark(student)
    if (filters.marks === "Pending" && !hasPending) {
      return false
    }
    if (filters.marks === "Complete" && (hasPending || !student.history.some((entry) => entry.completed))) {
      return false
    }
  }
  if (!inRange(categoryScore(student.groups, student.overall, filters.category), filters.score)) {
    return false
  }
  if (!inRange(student.coverage * 100, filters.coverage)) {
    return false
  }
  if (!hasRunFilter) {
    return true
  }
  return student.history.some((entry) => {
    const run = runsByCode[entry.runCode]
    return run ? runMatchesFilters(run, filters) : false
  })
}

function demoMatchesFilters(scenario: LinkedDemoScenario, filters: Filters): boolean {
  if (filters.from || filters.to || filters.assessment !== "All" || isRangeSet(filters.facilitatorScore)) {
    return false
  }
  if (filters.teams.length > 0 && !filters.teams.includes(scenario.teamCode)) {
    return false
  }
  if (!matchesProject(filters.projects, scenario.project)) {
    return false
  }
  if (filters.statuses.length > 0 && !filters.statuses.some((status) => status === scenario.status)) {
    return false
  }
  return filters.levels.length === 0 || filters.levels.includes(scenario.level)
}

export function isFilterSet(key: FilterKey, filters: Filters): boolean {
  switch (key) {
    case "category":
      return false
    case "period":
      return Boolean(filters.from || filters.to)
    case "search":
      return filters.search.trim().length > 0
    case "assessment":
    case "activity":
    case "marks":
      return filters[key] !== "All"
    case "facilitatorScore":
    case "score":
    case "coverage":
      return isRangeSet(filters[key])
    default:
      return filters[key].length > 0
  }
}

export function resetFilter(key: FilterKey): Partial<Filters> {
  switch (key) {
    case "period":
      return { from: "", to: "" }
    case "facilitatorScore":
    case "score":
    case "coverage":
      return { [key]: [0, 100] }
    case "search":
      return { search: "" }
    case "assessment":
      return { assessment: "All" }
    case "activity":
      return { activity: "All" }
    case "marks":
      return { marks: "All" }
    case "category":
      return { category: "Overall" }
    default:
      return { [key]: [] }
  }
}

export function filterRuns(filters: Filters): Run[] {
  return snapshot.runs.filter((run) => runMatchesFilters(run, filters))
}

export function filterStudents(filters: Filters): Student[] {
  const hasRunFilter = RUN_FILTER_KEYS.some((key) => isFilterSet(key, filters))
  return snapshot.students.filter((student) => studentMatchesFilters(student, filters, hasRunFilter))
}

export function filterDemoScenarios(filters: Filters): LinkedDemoScenario[] {
  return DEMO_SCENARIOS.filter((scenario) => demoMatchesFilters(scenario, filters))
}

export function filterView(filters: Filters): {
  students: Student[]
  runs: Run[]
  demoScenarios: LinkedDemoScenario[]
} {
  const students = filterStudents(filters)
  const runs = filterRuns(filters)
  const demoScenarios = filterDemoScenarios(filters)
  if (!STUDENT_FILTER_KEYS.some((key) => isFilterSet(key, filters))) {
    return { students, runs, demoScenarios }
  }
  const shownRunCodes = new Set(students.flatMap((student) => student.history.map((entry) => entry.runCode)))
  return {
    students,
    runs: runs.filter((run) => shownRunCodes.has(run.code)),
    demoScenarios: demoScenarios.filter(
      (scenario) => scenario.liveRun != null && shownRunCodes.has(scenario.liveRun.code),
    ),
  }
}
