import type { Level, Readiness, SkillGroup } from "./vocabulary"

export type PageKey =
  | "overview"
  | "issues"
  | "students"
  | "profile"
  | "talent"
  | "compare"
  | "scenarios"
  | "teams"
  | "pipeline"
  | "explore"
  | "assistant"
  | "trust"

export type ScoreCategory = "Overall" | SkillGroup
export type RunStatusLabel = "Planned" | "Running" | "Completed" | "On Hold"
export type RoleGroup = "Engineer" | "Project manager"
export type ExperienceLabel = "Engineering" | "Analytics" | "AI"
export type NextStepKind =
  "Ready for next level" | "Retake" | "In training" | "Awaiting assessment" | "Not started" | "Lab completed"
export type IssueSeverity = "Blocker" | "Warning" | "Info"
export type IssueOwner = "Facilitator" | "Project manager" | "Student" | "Data team"
export type IssueType =
  | "Assessment missing"
  | "Mark pending"
  | "Retake needed"
  | "Low score"
  | "Behind schedule"
  | "Unassigned tickets"
  | "On hold"
  | "Team too large"
  | "Data source"
  | "Data conflict"

/** 0-100, both ends included. The full range means "no filter". */
export type ScoreRange = [min: number, max: number]

/** Empty list, "", "All" and the full range mean "no filter". OR inside one filter, AND between filters. */
export interface Filters {
  search: string
  // Scenario runs
  teams: string[]
  projects: string[]
  levels: Level[]
  statuses: RunStatusLabel[]
  from: string
  to: string
  assessment: "All" | "Assessed" | "Waiting"
  facilitatorScore: ScoreRange
  // Students
  readiness: Readiness[]
  activity: "All" | "Active" | "Not active"
  roles: RoleGroup[]
  experience: ExperienceLabel[]
  /** the student has passed every level in the list */
  passedLevels: Level[]
  nextSteps: NextStepKind[]
  marks: "All" | "Complete" | "Pending"
  // Scores of the student, for the chosen category
  category: ScoreCategory
  score: ScoreRange
  /** percent */
  coverage: ScoreRange
  // Issues
  severities: IssueSeverity[]
  issueTypes: IssueType[]
  owners: IssueOwner[]
}

/** One control in the filter panel. "period" is `from` and `to` together. */
export type FilterKey = Exclude<keyof Filters, "from" | "to"> | "period"
