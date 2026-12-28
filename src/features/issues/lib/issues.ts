import type { SegmentedOption } from "@/components/data-display/SegmentedControl"
import { DEFAULT_FILTERS } from "@/domain/filters"
import { findIssues, type Issue } from "@/domain/issues"
import type { IssueOwner, IssueSeverity, Tone } from "@/types"

export type IssueGroupBy = "Severity" | "Owner" | "Team"

export interface IssueGroup {
  key: string
  label: string
  teamCode: string | null
  tone: Tone | null
  description?: string
  issues: Issue[]
}

export interface IssuesSummary {
  blockers: number
  warnings: number
  studentsAffected: number
  allTotal: number
  allBlockers: number
  allWarnings: number
  allStudentsAffected: number
}

export type IssueCheckTarget =
  | { kind: "scenario"; runCode: string; label: string }
  | { kind: "student"; studentId: string; label: string }
  | { kind: "team"; teamCode: string; label: string }
  | { kind: "trust"; label: string }

export const ISSUE_GROUP_OPTIONS: SegmentedOption<IssueGroupBy>[] = [
  { value: "Severity", label: "Severity" },
  { value: "Owner", label: "Owner" },
  { value: "Team", label: "Team" },
]

export const ISSUE_GROUP_ORDER: IssueGroupBy[] = ["Severity", "Owner", "Team"]

export const ISSUES_NOTES: string[] = [
  "Blockers stop lab completion or rest on failed data sources and must be fixed before decisions.",
  "Warnings need follow-up (pending marks, retakes, low scores, behind schedule, unassigned tickets, on hold, stale sources, or DEMO conflicts) without blocking completion.",
  "Students affected counts unique students directly named in the issues in view. Scenario-wide checks such as unassigned tickets or schedule pace list no individual students.",
  "Issues are sorted by severity first, then number of students affected, then title.",
]

const SEVERITY_ORDER: IssueSeverity[] = ["Blocker", "Warning", "Info"]

const OWNER_ORDER: IssueOwner[] = ["Facilitator", "Project manager", "Student", "Data team"]

const SEVERITY_TONE: Record<IssueSeverity, Tone> = {
  Blocker: "danger",
  Warning: "warning",
  Info: "info",
}

const SEVERITY_DESCRIPTION: Record<IssueSeverity, string> = {
  Blocker: "Stops lab completion or decisions until resolved",
  Warning: "Needs follow-up, does not block completion",
  Info: "For awareness",
}

const NO_TEAM_KEY = "__none__"

const ALL_ISSUES_BASE = findIssues(DEFAULT_FILTERS)

function countSeverity(issues: Issue[], severity: IssueSeverity): number {
  return issues.filter((issue) => issue.severity === severity).length
}

function countAffectedStudents(issues: Issue[]): number {
  return new Set(issues.flatMap((issue) => issue.students.map((student) => student.id))).size
}

const ALL_SUMMARY = {
  allTotal: ALL_ISSUES_BASE.length,
  allBlockers: countSeverity(ALL_ISSUES_BASE, "Blocker"),
  allWarnings: countSeverity(ALL_ISSUES_BASE, "Warning"),
  allStudentsAffected: countAffectedStudents(ALL_ISSUES_BASE),
}

export function issueSeverityTone(severity: IssueSeverity): Tone {
  return SEVERITY_TONE[severity]
}

export function summarizeIssues(issues: Issue[]): IssuesSummary {
  return {
    blockers: countSeverity(issues, "Blocker"),
    warnings: countSeverity(issues, "Warning"),
    studentsAffected: countAffectedStudents(issues),
    ...ALL_SUMMARY,
  }
}

export function groupIssues(issues: Issue[], groupBy: IssueGroupBy): IssueGroup[] {
  if (issues.length === 0) {
    return []
  }

  if (groupBy === "Severity") {
    return SEVERITY_ORDER.map((severity) => ({
      key: `severity:${severity}`,
      label: severity,
      teamCode: null,
      tone: SEVERITY_TONE[severity],
      description: SEVERITY_DESCRIPTION[severity],
      issues: issues.filter((issue) => issue.severity === severity),
    })).filter((group) => group.issues.length > 0)
  }

  if (groupBy === "Owner") {
    return OWNER_ORDER.map((owner) => ({
      key: `owner:${owner}`,
      label: owner,
      teamCode: null,
      tone: null,
      issues: issues.filter((issue) => issue.owner === owner),
    })).filter((group) => group.issues.length > 0)
  }

  const teamCodes = [
    ...new Set(issues.map((issue) => issue.teamCode).filter((code): code is string => code != null)),
  ].sort()
  const groups: IssueGroup[] = teamCodes.map((teamCode) => ({
    key: `team:${teamCode}`,
    label: teamCode,
    teamCode,
    tone: null,
    issues: issues.filter((issue) => issue.teamCode === teamCode),
  }))

  const ungrouped = issues.filter((issue) => issue.teamCode == null)
  if (ungrouped.length > 0) {
    groups.push({
      key: `team:${NO_TEAM_KEY}`,
      label: "No single team",
      teamCode: null,
      tone: null,
      issues: ungrouped,
    })
  }
  return groups
}

export function issueCheckTarget(issue: Issue): IssueCheckTarget {
  if (issue.runCode != null) {
    return { kind: "scenario", runCode: issue.runCode, label: "Check scenario" }
  }
  if (issue.students.length === 1) {
    return { kind: "student", studentId: issue.students[0].id, label: "Check student" }
  }
  if (issue.teamCode != null) {
    return { kind: "team", teamCode: issue.teamCode, label: "Check team" }
  }
  return { kind: "trust", label: "Data Trust" }
}
