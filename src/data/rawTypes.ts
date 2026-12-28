import type { Level, Role, RunStatus, SkillGroup, SkillScore, Student } from "@/types"

/** Shape of the exported JSON files. Only src/data may use these names. */
export interface RawRun {
  "Run Code": string
  "Run Name": string
  "Run Status": RunStatus
  "Run Start": string
  "Run End": string
  "Run Sprint Count": number
  "Run Current Sprint": number
  Students: number
  "Pct Done": number | null
  "Days Left": number | null
  "Goal Met": number | null
  Predictability: number | null
  Facilitator: number | null
  "Criterion Pct": number | null
  Attendance: number | null
  "KPI Index": number | null
  "Lab Name": string
  "Level Name": Level
  "Level Duration Weeks": number | null
  "Scenario Title": string | null
  "Scenario Description": string | null
  "Team Code": string
  Tickets: number | null
  Unassigned: number | null
}

export interface RawStudentRun {
  run: string
  role: Role
  member_at_end: boolean
  completed: boolean
  status: RunStatus
  assessed?: boolean
  passed?: boolean
  score?: number | null
  pm: Record<string, number | null> | null
  index: number | null
  attendance: number | null
  areas: SkillScore[]
  by_sprint: { sprint: number; index: number | null }[]
}

export interface RawStudent {
  id: string
  name: string
  email?: string | null
  github?: string | null
  joined?: string | null
  teams: string[]
  current_team: string
  history: RawStudentRun[]
  skills: SkillScore[]
  groups: Student["groups"]
  overall: number | null
  index: number | null
  facilitator: number | null
  fac_marks?: Record<string, number | null>
  coverage: number
  levels: Level[]
  lab_completed: boolean
  readiness: Student["readiness"]
  why: string
  blockers: string[]
  evidence_kpis: number
  current: {
    "Current Run": string | null
    "Cards Done": number | null
    "Cards Total": number | null
    "Cards In Progress": number | null
    "Open Alerts": number | null
    "Last Activity": string | null
  }
  work?: Student["work"]
}

export interface RawMeta {
  generated_utc: string
  source: string
  sample?: boolean
  weights: Record<SkillGroup, number>
  fac_weight?: number
  pass_mark?: number
  freshness: Record<string, string | number | null>
}

export interface RawAssessment {
  "Run Code": string
  "Assessed On": string
  "Assessment Summary": string | null
}

export interface RawCriterion {
  "Run Code": string
  "Criterion Id": string
  "Criterion Name": string
  "Criterion Level": string
  "Criterion Justification": string | null
  "Capped By Gate": string | null
}

export interface RawGate {
  "Run Code": string
  "Gate Id": string
  "Gate Triggered": boolean
  "Gate Note": string | null
}

export interface RawSource {
  source: string
  status: string
  loaded: string | null
  rows: number | null
  detail: string | null
}

export interface RawDemo {
  scenarios: {
    id: string
    team: string
    lab: string
    level: Level
    status: string
    context: string
    weeks_planned: number
  }[]
  milestones: { scenario: string; label: string; when: string }[]
}

export type RawKpis = Record<string, { name: string; definition: string; ai: boolean }>
