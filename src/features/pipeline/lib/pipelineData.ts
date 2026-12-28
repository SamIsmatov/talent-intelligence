import type { ToneLegendItem } from "@/components/data-display/ToneLegend"
import type { LinkedDemoScenario } from "@/domain/demo"
import { runStatusLabel } from "@/domain/runs"
import { formatPercent, parseDay } from "@/lib/format"
import { RUN_STATUS_TONE } from "@/lib/tones"
import type { DemoMilestone, Run, RunStatusLabel, Tone } from "@/types"

export interface PipelineTimelineItem {
  run: Run
  start: number
  end: number
  progress: number
  tone: Tone
  title: string
}

export type ColumnCardItem =
  { kind: "run"; key: string; run: Run } | { kind: "demo"; key: string; scenario: LinkedDemoScenario }

export type MilestoneRowItem =
  { kind: "live"; key: string; run: Run } | { kind: "demo"; key: string; milestone: DemoMilestone }

export const TIMELINE_LEGEND: ToneLegendItem[] = [
  { label: "completed", tone: "success" },
  { label: "cards done (running)", tone: "info" },
  { label: "planned", tone: "teal" },
  { label: "on hold", tone: "warning" },
  { label: "snapshot date", tone: "danger" },
]

export const PIPELINE_NOTES: string[] = [
  "Columns count live runs by their status and DEMO rows by the status in the brief. The Executive Overview counts only live records.",
  "Progress is cards done out of all cards on the run's board, as of the last KPI compute.",
  "Team 01 in the brief = T01 in the live data.",
]

export function formatRunFilterSummary(runCount: number, totalRuns: number, demoCount: number): string {
  const base = `${runCount} of ${totalRuns} scenario runs`
  return demoCount > 0 ? `${base} + ${demoCount} DEMO` : base
}

export function groupRunsByStatus(runs: Run[]): Record<RunStatusLabel, Run[]> {
  const grouped: Record<RunStatusLabel, Run[]> = {
    Planned: [],
    Running: [],
    Completed: [],
    "On Hold": [],
  }
  for (const run of runs) {
    grouped[runStatusLabel(run)].push(run)
  }
  return grouped
}

export function groupDemoScenariosByStatus(
  scenarios: LinkedDemoScenario[],
): Record<RunStatusLabel, LinkedDemoScenario[]> {
  return {
    Planned: scenarios.filter((scenario) => scenario.status === "Planned"),
    Running: scenarios.filter((scenario) => scenario.status === "Running"),
    Completed: scenarios.filter((scenario) => scenario.status === "Completed"),
    "On Hold": scenarios.filter((scenario) => scenario.status === "On Hold"),
  }
}

export function buildColumnItems(liveRuns: Run[], demoRuns: LinkedDemoScenario[]): ColumnCardItem[] {
  return [
    ...liveRuns.map((run): ColumnCardItem => ({ kind: "run", key: run.code, run })),
    ...demoRuns.map((scenario): ColumnCardItem => ({ kind: "demo", key: scenario.id, scenario })),
  ]
}

export function buildTimelineItems(runs: Run[]): PipelineTimelineItem[] {
  return [...runs]
    .sort((first, second) => parseDay(first.start).getTime() - parseDay(second.start).getTime())
    .map((run) => {
      const progress = run.status === "completed" ? 1 : (run.progress ?? 0)
      const status = runStatusLabel(run)
      return {
        run,
        start: parseDay(run.start).getTime(),
        end: parseDay(run.end).getTime(),
        progress,
        tone: RUN_STATUS_TONE[status],
        title: `${status} · ${formatPercent(progress)} done`,
      }
    })
}

export function buildLiveMilestones(runs: Run[]): Run[] {
  return runs
    .filter((run) => run.status === "active")
    .sort((first, second) => parseDay(first.end).getTime() - parseDay(second.end).getTime())
}

export function filterDemoMilestones(
  milestones: DemoMilestone[],
  demoScenarios: LinkedDemoScenario[],
): DemoMilestone[] {
  const visibleIds = new Set(demoScenarios.map((scenario) => scenario.id))
  return milestones.filter((milestone) => visibleIds.has(milestone.scenarioId))
}

export function buildMilestoneItems(
  liveMilestones: Run[],
  demoMilestones: DemoMilestone[],
): MilestoneRowItem[] {
  return [
    ...liveMilestones.map((run): MilestoneRowItem => ({ kind: "live", key: run.code, run })),
    ...demoMilestones.map((milestone): MilestoneRowItem => ({
      kind: "demo",
      key: `${milestone.scenarioId}-${milestone.label}`,
      milestone,
    })),
  ]
}

export function sortReconcileScenarios(scenarios: LinkedDemoScenario[]): LinkedDemoScenario[] {
  return [...scenarios].sort(
    (first, second) => Number(first.relation !== "conflict") - Number(second.relation !== "conflict"),
  )
}

export function reconcileRelationDetail(scenario: LinkedDemoScenario): string {
  if (scenario.relation === "conflict") {
    const liveStatus = scenario.liveRun ? runStatusLabel(scenario.liveRun) : "–"
    return `Live ${liveStatus}, DEMO ${scenario.status} · live record counted`
  }
  if (scenario.relation === "duplicate") {
    return "Counted once, from live data"
  }
  return `${scenario.status} · no live record, not counted`
}
