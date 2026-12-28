import type { SeriesBarDatum, SeriesBarDefinition } from "@/components/charts/SeriesBarChart"
import type { FactItem } from "@/components/data-display/FactGrid"
import { snapshot } from "@/data"
import { type LinkedDemoScenario } from "@/domain/demo"
import { levelRank, runStatusLabel } from "@/domain/runs"
import { formatNumber, formatPercent, weeksBetween } from "@/lib/format"
import type { Assessment, Criterion, Gate, Run, RunStatus, Student, StudentRun } from "@/types"

export type ScenarioItem =
  { kind: "run"; key: string; run: Run } | { kind: "demo"; key: string; scenario: LinkedDemoScenario }

export interface ScenarioContribution {
  student: Student
  entry: StudentRun
  technicalScore: number | null
}

export interface ScenarioRunDetails {
  assessment: Assessment | undefined
  criteria: Criterion[]
  triggeredGates: Gate[]
  contributions: ScenarioContribution[]
}

export const COMPARISON_SERIES: SeriesBarDefinition[] = [
  { key: "kpiIndex", label: "KPI index", tone: "info" },
  { key: "facilitator", label: "Facilitator", tone: "teal" },
]

export const CRITERION_LEVEL_RANK: Record<string, number> = {
  Exemplary: 0,
  Proficient: 1,
  Developing: 2,
  Beginning: 3,
}

export const SCENARIO_DATA_NOTES: string[] = [
  "Business context is the scenario brief from the lab definition.",
  "Facilitator score and criteria come from the Reporting app's final assessment of the team run.",
  "Contributions show each member's own KPI index and Technical score in that run.",
]

const NON_COMPLETED_DURATION: Record<Exclude<RunStatus, "completed">, string> = {
  active: "running",
  planned: "not started",
  on_hold: "on hold",
}

export function sortScenarioRuns(runs: Run[]): Run[] {
  return [...runs].sort(
    (first, second) =>
      levelRank(first.level) - levelRank(second.level) || first.teamCode.localeCompare(second.teamCode),
  )
}

export function buildScenarioItems(runs: Run[], demoScenarios: LinkedDemoScenario[]): ScenarioItem[] {
  return [
    ...runs.map((run): ScenarioItem => ({ kind: "run", key: run.code, run })),
    ...demoScenarios.map((scenario): ScenarioItem => ({ kind: "demo", key: scenario.id, scenario })),
  ]
}

export function formatRunFilterSummary(runCount: number, totalRuns: number, demoCount: number): string {
  const base = `${runCount} of ${totalRuns} scenario runs`
  return demoCount > 0 ? `${base} + ${demoCount} DEMO` : base
}

export function buildComparisonChartData(runs: Run[]): SeriesBarDatum[] {
  return runs
    .filter((run) => run.kpiIndex != null)
    .map((run) => ({
      label: `${run.project} ${run.level} · ${run.teamCode}`,
      values: {
        kpiIndex: run.kpiIndex,
        facilitator: run.facilitatorScore,
      },
    }))
}

export function formatRunStatusLine(run: Run): string {
  const label = runStatusLabel(run)
  return run.status === "active" ? `${label} · sprint ${run.currentSprint} of ${run.sprintCount}` : label
}

function formatActualDuration(run: Run): string {
  if (run.status === "completed") {
    return `${weeksBetween(run.start, run.end)} wk`
  }
  return NON_COMPLETED_DURATION[run.status]
}

export function buildRunFacts(run: Run): FactItem[] {
  return [
    {
      label: "planned / actual",
      value: `${formatNumber(run.plannedWeeks)} wk / ${formatActualDuration(run)}`,
    },
    { label: "facilitator score", value: formatNumber(run.facilitatorScore, 1) },
    { label: "criteria level %", value: formatNumber(run.criteriaPercent, 1) },
    { label: "sprint goals met", value: formatPercent(run.goalsMet) },
  ]
}

export function buildDemoFacts(scenario: LinkedDemoScenario): FactItem[] {
  return [
    { label: "planned", value: `${scenario.plannedWeeks} wk` },
    { label: "facilitator score", value: "–" },
    { label: "criteria level %", value: "–" },
    { label: "sprint goals met", value: "–" },
  ]
}

export function formatTriggeredGatesNote(gates: Gate[]): string {
  const list = gates.map((gate) => (gate.note ? `${gate.id} – ${gate.note}` : gate.id)).join("; ")
  return `${gates.length} gate(s) triggered: ${list}`
}

export function getScenarioRunDetails(runCode: string, students: Student[]): ScenarioRunDetails {
  const assessment = snapshot.assessments.find((item) => item.runCode === runCode)
  const criteria = snapshot.criteria.filter((item) => item.runCode === runCode)
  const triggeredGates = snapshot.gates.filter((gate) => gate.runCode === runCode && gate.triggered)
  const contributions: ScenarioContribution[] = []
  for (const student of students) {
    const entry = student.history.find((item) => item.runCode === runCode)
    if (!entry) continue
    const technicalScore = entry.skills.find((skill) => skill.area === "Technical skills")?.score ?? null
    contributions.push({ student, entry, technicalScore })
  }
  return { assessment, criteria, triggeredGates, contributions }
}
