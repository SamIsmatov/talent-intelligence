import type { Snapshot } from "@/types"
import { mapAssessment, mapCriterion, mapGate, mapKpis, mapSource } from "./mappers/mapEvidence"
import { mapRun } from "./mappers/mapRun"
import { mapStudent } from "./mappers/mapStudent"
import type {
  RawAssessment,
  RawCriterion,
  RawDemo,
  RawGate,
  RawKpis,
  RawMeta,
  RawRun,
  RawSource,
  RawStudent,
} from "./rawTypes"

/** Reads one file of `public/data`. */
export type ReadData = <T>(name: string) => Promise<T>

const fetchData: ReadData = async (name) => {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`)
  if (!response.ok) throw new Error(`Could not load ${name} (${response.status})`)
  return response.json()
}

/** Loads the whole dataset, all files at once. To connect real data, replace the files or `read`. */
export async function readSnapshot(read: ReadData = fetchData): Promise<Snapshot> {
  const [meta, demo, skills, kpis, runs, students, assessments, criteria, gates, sources] = await Promise.all(
    [
      read<RawMeta>("meta"),
      read<RawDemo>("demo"),
      read<Snapshot["skills"]>("skills"),
      read<RawKpis>("kpis"),
      read<RawRun[]>("runs"),
      read<RawStudent[]>("students"),
      read<RawAssessment[]>("assessments"),
      read<RawCriterion[]>("criteria"),
      read<RawGate[]>("gates"),
      read<RawSource[]>("sources"),
    ],
  )

  return {
    generatedAt: meta.generated_utc,
    source: meta.source,
    isSample: meta.sample ?? false,
    weights: meta.weights,
    facilitatorWeight: meta.fac_weight ?? 0.6,
    passMark: meta.pass_mark ?? 60,
    kpiComputedAt: (meta.freshness["KPI Compute"] as string | null) ?? null,
    boardSnapshotAt: (meta.freshness["Board Snapshot"] as string | null) ?? null,
    skills,
    kpis: mapKpis(kpis),
    runs: runs.map(mapRun),
    students: students.map(mapStudent),
    assessments: assessments.map(mapAssessment),
    criteria: criteria.map(mapCriterion),
    gates: gates.map(mapGate),
    sources: sources.map(mapSource),
    demoScenarios: demo.scenarios.map((x) => ({
      id: x.id,
      team: x.team,
      project: x.lab,
      level: x.level,
      status: x.status,
      context: x.context,
      plannedWeeks: x.weeks_planned,
    })),
    demoMilestones: demo.milestones.map((x) => ({ scenarioId: x.scenario, label: x.label, when: x.when })),
  }
}
