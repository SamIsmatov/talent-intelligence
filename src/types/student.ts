import type { KpiCode, Level, Readiness, Role, RunStatus, SkillGroup, Track } from "./vocabulary"

export interface SkillScore {
  area: string
  /** null = shown, not weighted */
  group: SkillGroup | null
  /** null = not assessed, never zero */
  score: number | null
  evidence: Record<KpiCode, number | null>
}

export type GroupScores = Record<SkillGroup, number | null>

/** A student's part in one run. */
export interface StudentRun {
  runCode: string
  role: Role
  status: RunStatus
  memberAtEnd: boolean
  completed: boolean
  assessed: boolean
  passed: boolean
  score: number | null
  index: number | null
  /** 0-1 */
  attendance: number | null
  pmScores: Record<KpiCode, number | null> | null
  skills: SkillScore[]
  sprints: { sprint: number; index: number | null }[]
}

export interface CurrentActivity {
  runCode: string | null
  cardsDone: number | null
  cardsTotal: number | null
  cardsInProgress: number | null
  openAlerts: number | null
  lastActivity: string | null
}

export interface TrackWork {
  tickets: number
  points: number
  areas: Record<string, number>
}

export interface Student {
  id: string
  name: string
  email: string | null
  github: string | null
  joined: string | null
  teams: string[]
  currentTeam: string
  history: StudentRun[]
  skills: SkillScore[]
  groups: GroupScores
  overall: number | null
  index: number | null
  facilitatorScore: number | null
  /** run code -> the facilitator's individual mark */
  facilitatorMarks: Record<string, number | null>
  /** 0-1 */
  coverage: number
  passedLevels: Level[]
  labCompleted: boolean
  readiness: Readiness
  readinessReason: string
  blockers: string[]
  evidenceKpiCount: number
  current: CurrentActivity
  work: Partial<Record<Track, TrackWork>>
}
