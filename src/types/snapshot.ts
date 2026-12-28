import type { Run } from "./run"
import type { Student } from "./student"
import type { KpiCode, Level, SkillGroup } from "./vocabulary"

export interface SkillDefinition {
  area: string
  group: SkillGroup | null
  kpis: KpiCode[]
}

export interface KpiDefinition {
  name: string
  definition: string
  aiRated: boolean
}

export interface Assessment {
  runCode: string
  assessedOn: string
  summary: string | null
}

export interface Criterion {
  runCode: string
  id: string
  name: string
  level: string
  justification: string | null
  cappedByGate: string | null
}

export interface Gate {
  runCode: string
  id: string
  triggered: boolean
  note: string | null
}

export interface DataSource {
  name: string
  status: string
  loadedAt: string | null
  rowCount: number | null
  detail: string | null
}

/** A row from the project brief that is shown next to live runs but never merged into them. */
export interface DemoScenario {
  id: string
  team: string
  project: string
  level: Level
  status: string
  context: string
  plannedWeeks: number
}

export interface DemoMilestone {
  scenarioId: string
  label: string
  when: string
}

export interface Snapshot {
  generatedAt: string
  source: string
  isSample: boolean
  weights: Record<SkillGroup, number>
  /** 0-1: share of the facilitator's mark in the overall score */
  facilitatorWeight: number
  passMark: number
  kpiComputedAt: string | null
  boardSnapshotAt: string | null
  skills: SkillDefinition[]
  kpis: Record<KpiCode, KpiDefinition>
  runs: Run[]
  students: Student[]
  assessments: Assessment[]
  criteria: Criterion[]
  gates: Gate[]
  sources: DataSource[]
  demoScenarios: DemoScenario[]
  demoMilestones: DemoMilestone[]
}
