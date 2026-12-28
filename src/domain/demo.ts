import { snapshot } from "@/data"
import type { DemoScenario, Run } from "@/types"
import { canonicalTeamCode, runStatusLabel } from "./runs"

export interface LinkedDemoScenario extends DemoScenario {
  teamCode: string
  liveRun: Run | null
  relation: "duplicate" | "conflict" | "unverified"
}

function linkScenario(scenario: DemoScenario): LinkedDemoScenario {
  const teamCode = canonicalTeamCode(scenario.team)
  const liveRun =
    snapshot.runs.find(
      (run) =>
        run.teamCode === teamCode &&
        run.project.toLowerCase() === scenario.project.toLowerCase() &&
        run.level === scenario.level,
    ) ?? null
  const relation = !liveRun
    ? "unverified"
    : runStatusLabel(liveRun) === scenario.status
      ? "duplicate"
      : "conflict"
  return { ...scenario, teamCode, liveRun, relation }
}

export const DEMO_SCENARIOS: LinkedDemoScenario[] = snapshot.demoScenarios.map(linkScenario)

export const DEMO_CONFLICTS: LinkedDemoScenario[] = DEMO_SCENARIOS.filter(
  (scenario) => scenario.relation === "conflict",
)
