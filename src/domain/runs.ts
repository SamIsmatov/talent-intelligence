import { runsByCode, snapshot } from "@/data"
import type { Level, Run, RunStatus, RunStatusLabel } from "@/types"

export const REQUIRED_LEVELS: Level[] = ["Easy", "Medium", "Hard"]

export const LEVEL_LABEL: Record<Level, string> = {
  Easy: "Easy / Build",
  Medium: "Medium / Extend",
  Hard: "Hard / Design",
  AI: "AI / Maintenance",
}

const LEVEL_ORDER: Record<Level, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
  AI: 4,
}

export const RUN_STATUS_ORDER: RunStatusLabel[] = ["Planned", "Running", "Completed", "On Hold"]

const STATUS_LABELS: Record<RunStatus, RunStatusLabel> = {
  planned: "Planned",
  active: "Running",
  completed: "Completed",
  on_hold: "On Hold",
}

export function levelRank(level: Level): number {
  return LEVEL_ORDER[level] ?? 9
}

export function runStatusLabel(run: Run): RunStatusLabel {
  return STATUS_LABELS[run.status]
}

export function runTitle(runCode: string): string {
  const run = runsByCode[runCode]
  return run ? `${run.project} ${run.level}` : runCode
}

export function matchesProject(selectedProjects: string[], project: string): boolean {
  return (
    selectedProjects.length === 0 ||
    selectedProjects.some((candidate) => candidate.toLowerCase() === project.toLowerCase())
  )
}

const ASSESSED_RUNS: Set<string> = new Set([
  ...snapshot.assessments.map((assessment) => assessment.runCode),
  ...snapshot.students.flatMap((student) =>
    student.history.filter((entry) => entry.assessed).map((entry) => entry.runCode),
  ),
])

export function isRunAssessed(runCode: string): boolean {
  return ASSESSED_RUNS.has(runCode)
}

export function canonicalTeamCode(team: string): string {
  const match = /^team\s*0*(\d+)$/i.exec(team.trim())
  return match ? `T${match[1].padStart(2, "0")}` : team
}

export const ALL_LEVELS: Level[] = [
  ...new Set([
    ...snapshot.runs.map((run) => run.level),
    ...snapshot.demoScenarios.map((scenario) => scenario.level),
    ...REQUIRED_LEVELS,
  ]),
].sort((first, second) => levelRank(first) - levelRank(second) || first.localeCompare(second))

export const ALL_TEAMS: string[] = [
  ...new Set([
    ...snapshot.runs.map((run) => run.teamCode),
    ...snapshot.students.flatMap((student) => student.teams),
    ...snapshot.demoScenarios.map((scenario) => canonicalTeamCode(scenario.team)),
  ]),
].sort()

export const ALL_PROJECTS: string[] = [
  ...snapshot.runs.map((run) => run.project),
  ...snapshot.demoScenarios.map((scenario) => scenario.project),
]
  .filter(
    (project, index, projects) =>
      projects.findIndex((candidate) => candidate.toLowerCase() === project.toLowerCase()) === index,
  )
  .sort()
