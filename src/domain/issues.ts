import { runsByCode, snapshot } from "@/data"
import { formatAge, formatDay, formatNumber, plural } from "@/lib/format"
import type { Filters, IssueOwner, IssueSeverity, IssueType, Run, Student } from "@/types"
import { DEMO_CONFLICTS } from "./demo"
import { REQUIRED_LEVELS, isRunAssessed, matchesProject, runStatusLabel, runTitle } from "./runs"
import { schedule } from "./schedule"
import { nextStep, nextStepKind } from "./scoring"
import { historyNewestFirst } from "./students"
import { SNAPSHOT_TIME } from "./time"

const MAX_TEAM_SIZE = 6
const LOW_SCORE_THRESHOLD = 50
const SEVERITY_ORDER: Record<IssueSeverity, number> = {
  Blocker: 0,
  Warning: 1,
  Info: 2,
}

export interface Issue {
  id: string
  type: IssueType
  severity: IssueSeverity
  owner: IssueOwner
  title: string
  detail: string
  action: string
  teamCode: string | null
  runCode: string | null
  students: Student[]
}

function membersOfRun(runCode: string): Student[] {
  return snapshot.students.filter((student) => student.history.some((entry) => entry.runCode === runCode))
}

function buildRunIssues(run: Run): Issue[] {
  const issues: Issue[] = []
  const label = `${runTitle(run.code)} (${run.teamCode})`
  const members = membersOfRun(run.code)
  const completedMembers = members.filter((student) =>
    student.history.some((entry) => entry.runCode === run.code && entry.completed),
  )

  if (run.status === "completed" && !isRunAssessed(run.code)) {
    const heldBack = completedMembers.filter((student) =>
      student.history.some((entry) => entry.runCode === run.code && !entry.assessed),
    )
    issues.push({
      id: `assessment-missing:${run.code}`,
      type: "Assessment missing",
      severity: "Blocker",
      owner: "Facilitator",
      title: `Assessment missing for ${label}`,
      detail: `${plural(heldBack.length, "student")} completed ${runTitle(run.code)} on ${formatDay(run.end)}, waiting for facilitator assessment.`,
      action: `Submit the facilitator assessment for ${label}.`,
      teamCode: run.teamCode,
      runCode: run.code,
      students: heldBack,
    })
  }

  if (run.status === "completed" && isRunAssessed(run.code)) {
    const pendingStudents = completedMembers.filter(
      (student) =>
        student.history.some((entry) => entry.runCode === run.code && entry.assessed) &&
        student.facilitatorMarks[run.code] == null,
    )
    if (pendingStudents.length > 0) {
      issues.push({
        id: `mark-pending:${run.code}`,
        type: "Mark pending",
        severity: "Warning",
        owner: "Facilitator",
        title: `Marks pending on ${label}`,
        detail: `${plural(pendingStudents.length, "student")} completed this assessed scenario without an individual facilitator mark.`,
        action: `Enter individual facilitator marks for ${label}.`,
        teamCode: run.teamCode,
        runCode: run.code,
        students: pendingStudents,
      })
    }
  }

  const memberCount = Math.max(run.studentCount, members.length)
  if (run.status !== "planned" && memberCount > MAX_TEAM_SIZE) {
    issues.push({
      id: `team-too-large:${run.code}`,
      type: "Team too large",
      severity: "Warning",
      owner: "Facilitator",
      title: `${label} has ${memberCount} members`,
      detail: `Team size is ${memberCount}, above the ${MAX_TEAM_SIZE}-member limit.`,
      action: `Rebalance ${run.teamCode} on ${runTitle(run.code)} to at most ${MAX_TEAM_SIZE} members.`,
      teamCode: run.teamCode,
      runCode: run.code,
      students: [],
    })
  }

  if (run.status === "active" && run.unassignedTicketCount > 0) {
    issues.push({
      id: `unassigned-tickets:${run.code}`,
      type: "Unassigned tickets",
      severity: "Warning",
      owner: "Project manager",
      title: `${plural(run.unassignedTicketCount, "unassigned ticket")} on ${label}`,
      detail: `${run.unassignedTicketCount} of ${run.ticketCount} tickets have no assignee, so the work credits nobody.`,
      action: `Assign the open tickets on ${label}.`,
      teamCode: run.teamCode,
      runCode: run.code,
      students: [],
    })
  }

  const sched = schedule(run)
  if (sched?.label === "Behind") {
    const daysNote = run.daysLeft != null ? `; ${plural(run.daysLeft, "day")} left` : ""
    issues.push({
      id: `behind-schedule:${run.code}`,
      type: "Behind schedule",
      severity: "Warning",
      owner: "Project manager",
      title: `${label} is behind schedule`,
      detail: `${sched.note}${daysNote}.`,
      action: `Review scope and unblock tickets for ${label}.`,
      teamCode: run.teamCode,
      runCode: run.code,
      students: [],
    })
  }

  if (run.status === "on_hold") {
    issues.push({
      id: `on-hold:${run.code}`,
      type: "On hold",
      severity: "Warning",
      owner: "Facilitator",
      title: `${label} is on hold`,
      detail: `Started ${formatDay(run.start)}, planned to end ${formatDay(run.end)} with ${plural(run.studentCount, "member")}.`,
      action: `Decide when to resume or close ${label}.`,
      teamCode: run.teamCode,
      runCode: run.code,
      students: [],
    })
  }

  return issues
}

function buildSourceIssues(): Issue[] {
  return snapshot.sources
    .filter((source) => source.status !== "ok")
    .map((source) => {
      const failed = source.status === "failed"
      const age = formatAge(source.loadedAt, SNAPSHOT_TIME) ?? "never"
      const detailParts = [source.detail, `Last loaded ${age}`].filter(Boolean)
      return {
        id: `data-source:${source.name}`,
        type: "Data source",
        severity: failed ? "Blocker" : "Warning",
        owner: "Data team",
        title: `${source.name} data: ${source.status}`,
        detail: `${detailParts.join(" · ")}.`,
        action: failed
          ? `Investigate and reload the ${source.name} data source.`
          : `Refresh the ${source.name} data source.`,
        teamCode: null,
        runCode: null,
        students: [],
      }
    })
}

function buildConflictIssues(): Issue[] {
  return DEMO_CONFLICTS.map((conflict) => ({
    id: `data-conflict:${conflict.id}`,
    type: "Data conflict",
    severity: "Warning",
    owner: "Data team",
    title: `Status conflict on ${conflict.project} ${conflict.level} (${conflict.teamCode})`,
    detail: `DEMO brief lists ${conflict.status}, while live run is ${conflict.liveRun ? runStatusLabel(conflict.liveRun) : "missing"}.`,
    action: `Reconcile the DEMO brief status for ${conflict.teamCode}.`,
    teamCode: conflict.teamCode,
    runCode: conflict.liveRun?.code ?? null,
    students: [],
  }))
}

function failedRetakeRunCode(student: Student): string | null {
  const neededLevel = REQUIRED_LEVELS.find((level) => !student.passedLevels.includes(level))
  const history = historyNewestFirst(student)
  const matching = history.find((entry) => {
    const run = runsByCode[entry.runCode]
    if (!entry.completed || entry.passed || !run) return false
    return neededLevel ? run.level === neededLevel : REQUIRED_LEVELS.includes(run.level)
  })
  return matching?.runCode ?? null
}

function buildStudentIssues(): Issue[] {
  const issues: Issue[] = []
  for (const student of snapshot.students) {
    if (nextStepKind(student) === "Retake") {
      const runCode = failedRetakeRunCode(student)
      const step = nextStep(student)
      issues.push({
        id: `retake-needed:${student.id}`,
        type: "Retake needed",
        severity: "Warning",
        owner: "Student",
        title: `${student.name}: ${step.label}`,
        detail: `${student.name} (${student.currentTeam}) did not pass the required scenario${student.readinessReason ? ` · ${student.readinessReason}` : ""}.`,
        action: `${step.label}.`,
        teamCode: runCode ? (runsByCode[runCode]?.teamCode ?? student.currentTeam) : student.currentTeam,
        runCode,
        students: [student],
      })
      continue
    }

    if (student.overall != null && student.overall < LOW_SCORE_THRESHOLD) {
      issues.push({
        id: `low-score:${student.id}`,
        type: "Low score",
        severity: "Warning",
        owner: "Student",
        title: `${student.name}: low score (${formatNumber(student.overall, 1)})`,
        detail: `Overall score is ${formatNumber(student.overall, 1)}, below ${LOW_SCORE_THRESHOLD}${student.readinessReason ? ` · ${student.readinessReason}` : ""}.`,
        action: `Review skill gaps and set a recovery plan for ${student.name}.`,
        teamCode: student.currentTeam,
        runCode: null,
        students: [student],
      })
    }
  }
  return issues
}

const ALL_ISSUES: Issue[] = [
  ...snapshot.runs.flatMap(buildRunIssues),
  ...buildSourceIssues(),
  ...buildConflictIssues(),
  ...buildStudentIssues(),
].sort(
  (first, second) =>
    SEVERITY_ORDER[first.severity] - SEVERITY_ORDER[second.severity] ||
    second.students.length - first.students.length ||
    first.title.localeCompare(second.title),
)

export const OPEN_BLOCKER_COUNT: number = ALL_ISSUES.filter((issue) => issue.severity === "Blocker").length

function matchesIssueRunFilters(issue: Issue, filters: Filters): boolean {
  const hasRunFilter = filters.projects.length > 0 || filters.levels.length > 0 || filters.statuses.length > 0
  if (!hasRunFilter) {
    return true
  }
  const run = issue.runCode ? runsByCode[issue.runCode] : undefined
  if (!run) {
    return false
  }
  if (!matchesProject(filters.projects, run.project)) {
    return false
  }
  if (filters.levels.length > 0 && !filters.levels.includes(run.level)) {
    return false
  }
  return filters.statuses.length === 0 || filters.statuses.includes(runStatusLabel(run))
}

function matchesIssueSearch(issue: Issue, query: string): boolean {
  if (!query) {
    return true
  }
  return (
    issue.title.toLowerCase().includes(query) ||
    issue.detail.toLowerCase().includes(query) ||
    issue.students.some((student) => student.name.toLowerCase().includes(query))
  )
}

export function findIssues(filters: Filters): Issue[] {
  const query = filters.search.trim().toLowerCase()
  return ALL_ISSUES.filter((issue) => {
    if (filters.severities.length > 0 && !filters.severities.includes(issue.severity)) {
      return false
    }
    if (filters.issueTypes.length > 0 && !filters.issueTypes.includes(issue.type)) {
      return false
    }
    if (filters.owners.length > 0 && !filters.owners.includes(issue.owner)) {
      return false
    }
    if (filters.teams.length > 0 && (!issue.teamCode || !filters.teams.includes(issue.teamCode))) {
      return false
    }
    if (!matchesIssueRunFilters(issue, filters)) {
      return false
    }
    return matchesIssueSearch(issue, query)
  })
}
