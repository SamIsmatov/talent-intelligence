import { snapshot } from "@/data"
import { experienceOf } from "@/domain/experience"
import { DEFAULT_FILTERS } from "@/domain/filters"
import { findIssues } from "@/domain/issues"
import { pmRuns } from "@/domain/pm"
import { ALL_LEVELS, ALL_PROJECTS, ALL_TEAMS, RUN_STATUS_ORDER, runStatusLabel } from "@/domain/runs"
import { SKILL_GROUPS, nextStep } from "@/domain/scoring"
import { READINESS_ORDER } from "@/domain/students"
import type {
  ExperienceLabel,
  FilterKey,
  Filters,
  IssueOwner,
  IssueSeverity,
  IssueType,
  NextStepKind,
  RoleGroup,
  ScoreCategory,
  ScoreRange,
} from "@/types"

export type FilterGroup = "Scenarios" | "Students" | "Scores" | "Issues"
export type FilterKind = "search" | "multi" | "choice" | "range" | "period"

export const FILTER_GROUPS: FilterGroup[] = ["Scenarios", "Students", "Scores", "Issues"]

export interface FilterOption<T extends string = string> {
  value: T
  label: string
  count?: number
}

export type FilterChangeHandler = <K extends keyof Filters>(key: K, value: Filters[K]) => void

export type FilterDefinition =
  | {
      kind: "search"
      label: string
      group: FilterGroup
      placeholder: string
    }
  | {
      kind: "multi"
      label: string
      group: FilterGroup
      options: FilterOption[]
      get: (filters: Filters) => string[]
      set: (value: string[], onChange: FilterChangeHandler) => void
    }
  | {
      kind: "choice"
      label: string
      group: FilterGroup
      options: FilterOption[]
      get: (filters: Filters) => string
      set: (value: string, onChange: FilterChangeHandler) => void
    }
  | {
      kind: "range"
      label: string
      group: FilterGroup
      min: number
      max: number
      unit?: string
      get: (filters: Filters) => ScoreRange
      set: (value: ScoreRange, onChange: FilterChangeHandler) => void
    }
  | {
      kind: "period"
      label: string
      group: FilterGroup
    }

const ROLE_GROUPS: RoleGroup[] = ["Engineer", "Project manager"]
const EXPERIENCE_LABELS: ExperienceLabel[] = ["Engineering", "Analytics", "AI"]
const NEXT_STEP_KINDS: NextStepKind[] = [
  "Ready for next level",
  "Retake",
  "In training",
  "Awaiting assessment",
  "Not started",
  "Lab completed",
]
const ISSUE_SEVERITIES: IssueSeverity[] = ["Blocker", "Warning", "Info"]
const ISSUE_OWNERS: IssueOwner[] = ["Facilitator", "Project manager", "Student", "Data team"]
const ISSUE_TYPES: IssueType[] = [
  "Assessment missing",
  "Mark pending",
  "Retake needed",
  "Low score",
  "Behind schedule",
  "Unassigned tickets",
  "On hold",
  "Team too large",
  "Data source",
  "Data conflict",
]

const ASSESSMENT_OPTIONS: FilterOption<Filters["assessment"]>[] = [
  { value: "All", label: "All" },
  { value: "Assessed", label: "Assessed" },
  { value: "Waiting", label: "Waiting" },
]

const ACTIVITY_OPTIONS: FilterOption<Filters["activity"]>[] = [
  { value: "All", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Not active", label: "Not active" },
]

const MARKS_OPTIONS: FilterOption<Filters["marks"]>[] = [
  { value: "All", label: "All" },
  { value: "Complete", label: "Complete" },
  { value: "Pending", label: "Pending" },
]

const CATEGORY_OPTIONS: FilterOption<ScoreCategory>[] = [
  { value: "Overall", label: "Overall" },
  ...SKILL_GROUPS.map((group) => ({ value: group, label: group })),
]

const ALL_ISSUES = findIssues(DEFAULT_FILTERS)

function studentNextStepKind(label: string): NextStepKind {
  if (label === "Lab completed") return "Lab completed"
  if (label.startsWith("In training")) return "In training"
  if (label.startsWith("Awaiting assessment")) return "Awaiting assessment"
  if (label.startsWith("Retake")) return "Retake"
  if (label.startsWith("Ready for")) return "Ready for next level"
  return "Not started"
}

function countBy<T>(items: readonly T[], match: (item: T) => boolean): number {
  let count = 0
  for (const item of items) {
    if (match(item)) count += 1
  }
  return count
}

function pickAllowed<V extends string>(allowed: readonly V[], selected: string[]): V[] {
  return allowed.filter((item) => selected.includes(item))
}

function findChoice<V extends string>(options: readonly FilterOption<V>[], value: string): V | undefined {
  return options.find((option) => option.value === value)?.value
}

export const FILTER_DEFINITIONS: Record<FilterKey, FilterDefinition> = {
  search: {
    kind: "search",
    label: "Search",
    group: "Students",
    placeholder: "Search...",
  },
  teams: {
    kind: "multi",
    label: "Team",
    group: "Scenarios",
    options: ALL_TEAMS.map((team) => ({
      value: team,
      label: team,
      count: countBy(snapshot.runs, (run) => run.teamCode === team),
    })),
    get: (filters) => filters.teams,
    set: (value, onChange) => onChange("teams", value),
  },
  projects: {
    kind: "multi",
    label: "Project",
    group: "Scenarios",
    options: ALL_PROJECTS.map((project) => ({
      value: project,
      label: project,
      count: countBy(snapshot.runs, (run) => run.project.toLowerCase() === project.toLowerCase()),
    })),
    get: (filters) => filters.projects,
    set: (value, onChange) => onChange("projects", value),
  },
  levels: {
    kind: "multi",
    label: "Difficulty",
    group: "Scenarios",
    options: ALL_LEVELS.map((level) => ({
      value: level,
      label: level,
      count: countBy(snapshot.runs, (run) => run.level === level),
    })),
    get: (filters) => filters.levels,
    set: (value, onChange) => onChange("levels", pickAllowed(ALL_LEVELS, value)),
  },
  statuses: {
    kind: "multi",
    label: "Status",
    group: "Scenarios",
    options: RUN_STATUS_ORDER.map((status) => ({
      value: status,
      label: status,
      count: countBy(snapshot.runs, (run) => runStatusLabel(run) === status),
    })),
    get: (filters) => filters.statuses,
    set: (value, onChange) => onChange("statuses", pickAllowed(RUN_STATUS_ORDER, value)),
  },
  period: {
    kind: "period",
    label: "Period",
    group: "Scenarios",
  },
  assessment: {
    kind: "choice",
    label: "Assessment",
    group: "Scenarios",
    options: ASSESSMENT_OPTIONS,
    get: (filters) => filters.assessment,
    set: (value, onChange) => {
      const match = findChoice(ASSESSMENT_OPTIONS, value)
      if (match) onChange("assessment", match)
    },
  },
  facilitatorScore: {
    kind: "range",
    label: "Facilitator score",
    group: "Scenarios",
    min: 0,
    max: 100,
    get: (filters) => filters.facilitatorScore,
    set: (value, onChange) => onChange("facilitatorScore", value),
  },
  readiness: {
    kind: "multi",
    label: "Readiness",
    group: "Students",
    options: READINESS_ORDER.map((readiness) => ({
      value: readiness,
      label: readiness,
      count: countBy(snapshot.students, (student) => student.readiness === readiness),
    })),
    get: (filters) => filters.readiness,
    set: (value, onChange) => onChange("readiness", pickAllowed(READINESS_ORDER, value)),
  },
  activity: {
    kind: "choice",
    label: "Activity",
    group: "Students",
    options: ACTIVITY_OPTIONS,
    get: (filters) => filters.activity,
    set: (value, onChange) => {
      const match = findChoice(ACTIVITY_OPTIONS, value)
      if (match) onChange("activity", match)
    },
  },
  roles: {
    kind: "multi",
    label: "Role",
    group: "Students",
    options: ROLE_GROUPS.map((role) => ({
      value: role,
      label: role,
      count: countBy(snapshot.students, (student) =>
        role === "Project manager"
          ? pmRuns(student).length > 0
          : student.history.some((entry) => entry.role === "engineer"),
      ),
    })),
    get: (filters) => filters.roles,
    set: (value, onChange) => onChange("roles", pickAllowed(ROLE_GROUPS, value)),
  },
  experience: {
    kind: "multi",
    label: "Experience",
    group: "Students",
    options: EXPERIENCE_LABELS.map((label) => ({
      value: label,
      label,
      count: countBy(snapshot.students, (student) =>
        experienceOf(student).some((item) => item.label === label),
      ),
    })),
    get: (filters) => filters.experience,
    set: (value, onChange) => onChange("experience", pickAllowed(EXPERIENCE_LABELS, value)),
  },
  passedLevels: {
    kind: "multi",
    label: "Passed levels",
    group: "Students",
    options: ALL_LEVELS.map((level) => ({
      value: level,
      label: level,
      count: countBy(snapshot.students, (student) => student.passedLevels.includes(level)),
    })),
    get: (filters) => filters.passedLevels,
    set: (value, onChange) => onChange("passedLevels", pickAllowed(ALL_LEVELS, value)),
  },
  nextSteps: {
    kind: "multi",
    label: "Next step",
    group: "Students",
    options: NEXT_STEP_KINDS.map((kind) => ({
      value: kind,
      label: kind,
      count: countBy(snapshot.students, (student) => studentNextStepKind(nextStep(student).label) === kind),
    })),
    get: (filters) => filters.nextSteps,
    set: (value, onChange) => onChange("nextSteps", pickAllowed(NEXT_STEP_KINDS, value)),
  },
  marks: {
    kind: "choice",
    label: "Facilitator marks",
    group: "Students",
    options: MARKS_OPTIONS,
    get: (filters) => filters.marks,
    set: (value, onChange) => {
      const match = findChoice(MARKS_OPTIONS, value)
      if (match) onChange("marks", match)
    },
  },
  category: {
    kind: "choice",
    label: "Score",
    group: "Scores",
    options: CATEGORY_OPTIONS,
    get: (filters) => filters.category,
    set: (value, onChange) => {
      const match = findChoice(CATEGORY_OPTIONS, value)
      if (match) onChange("category", match)
    },
  },
  score: {
    kind: "range",
    label: "Score range",
    group: "Scores",
    min: 0,
    max: 100,
    get: (filters) => filters.score,
    set: (value, onChange) => onChange("score", value),
  },
  coverage: {
    kind: "range",
    label: "Evidence coverage",
    group: "Scores",
    min: 0,
    max: 100,
    unit: "%",
    get: (filters) => filters.coverage,
    set: (value, onChange) => onChange("coverage", value),
  },
  severities: {
    kind: "multi",
    label: "Severity",
    group: "Issues",
    options: ISSUE_SEVERITIES.map((severity) => ({
      value: severity,
      label: severity,
      count: countBy(ALL_ISSUES, (issue) => issue.severity === severity),
    })),
    get: (filters) => filters.severities,
    set: (value, onChange) => onChange("severities", pickAllowed(ISSUE_SEVERITIES, value)),
  },
  issueTypes: {
    kind: "multi",
    label: "Issue type",
    group: "Issues",
    options: ISSUE_TYPES.map((type) => ({
      value: type,
      label: type,
      count: countBy(ALL_ISSUES, (issue) => issue.type === type),
    })),
    get: (filters) => filters.issueTypes,
    set: (value, onChange) => onChange("issueTypes", pickAllowed(ISSUE_TYPES, value)),
  },
  owners: {
    kind: "multi",
    label: "Owner",
    group: "Issues",
    options: ISSUE_OWNERS.map((owner) => ({
      value: owner,
      label: owner,
      count: countBy(ALL_ISSUES, (issue) => issue.owner === owner),
    })),
    get: (filters) => filters.owners,
    set: (value, onChange) => onChange("owners", pickAllowed(ISSUE_OWNERS, value)),
  },
}
