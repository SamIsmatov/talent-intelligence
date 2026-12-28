import { runsByCode, snapshot } from "@/data"
import { formatNumber } from "@/lib/format"
import type {
  GroupScores,
  Level,
  NextStepKind,
  ScoreCategory,
  SkillGroup,
  SkillScore,
  Student,
  StudentRun,
  Tone,
} from "@/types"
import { ALL_LEVELS, REQUIRED_LEVELS, runTitle } from "./runs"
import { historyNewestFirst } from "./students"

const ALL_SKILL_GROUPS: SkillGroup[] = ["Technical", "Problem solving", "Comm & Collab", "Own & Adapt"]

function isSkillGroup(key: string): key is SkillGroup {
  return ALL_SKILL_GROUPS.some((group) => group === key)
}

export const SKILL_GROUPS: SkillGroup[] = Object.keys(snapshot.weights).filter(isSkillGroup)

const FACILITATOR_PERCENT = Math.round(snapshot.facilitatorWeight * 100)
const INDEX_PERCENT = 100 - FACILITATOR_PERCENT

export const INDEX_WEIGHT_LABEL = {
  facilitator: `${FACILITATOR_PERCENT}%`,
  index: `${INDEX_PERCENT}%`,
}

export function average(values: (number | null | undefined)[]): number | null {
  const present = values.filter((value): value is number => value != null)
  if (present.length === 0) {
    return null
  }
  return present.reduce((sum, value) => sum + value, 0) / present.length
}

export const FLAT_AREAS: Set<string> = new Set(
  snapshot.skills
    .map((skillDefinition) => skillDefinition.area)
    .filter((area) => {
      const scores = snapshot.students
        .map((student) => student.skills.find((skill) => skill.area === area)?.score ?? null)
        .filter((score): score is number => score != null)
      return scores.length > 1 && Math.min(...scores) === Math.max(...scores)
    }),
)

export function comparableAssessedSkills(student: Student): (SkillScore & { score: number })[] {
  return student.skills.filter(
    (skill): skill is SkillScore & { score: number } => skill.score != null && !FLAT_AREAS.has(skill.area),
  )
}

export function strengths(student: Student): SkillScore[] {
  return comparableAssessedSkills(student)
    .filter((skill) => skill.score >= 70)
    .sort((first, second) => second.score - first.score)
    .slice(0, 3)
}

export function developmentAreas(student: Student): SkillScore[] {
  return comparableAssessedSkills(student)
    .filter((skill) => skill.score < 60)
    .sort((first, second) => first.score - second.score)
    .slice(0, 3)
}

export function categoryScore(
  groups: GroupScores,
  overall: number | null,
  category: ScoreCategory,
): number | null {
  return category === "Overall" ? overall : groups[category]
}

export interface TeamScoreSummary {
  overall: number | null
  groups: GroupScores
  skills: { area: string; group: SkillGroup | null; score: number | null }[]
}

export function teamScores(student: Student, team: string): TeamScoreSummary | null {
  const completedRuns = student.history.filter(
    (entry) => entry.completed && runsByCode[entry.runCode]?.teamCode === team,
  )
  if (completedRuns.length === 0) {
    return null
  }
  const skills = snapshot.skills.map((definition) => {
    const kpiAverages = definition.kpis.map((kpiCode) =>
      average(
        completedRuns.map(
          (entry) => entry.skills.find((skill) => skill.area === definition.area)?.evidence[kpiCode],
        ),
      ),
    )
    return { area: definition.area, group: definition.group, score: average(kpiAverages) }
  })
  const groupAverage = (group: SkillGroup) =>
    average(skills.filter((skill) => skill.group === group).map((skill) => skill.score))
  const groups: GroupScores = {
    Technical: groupAverage("Technical"),
    "Problem solving": groupAverage("Problem solving"),
    "Comm & Collab": groupAverage("Comm & Collab"),
    "Own & Adapt": groupAverage("Own & Adapt"),
  }
  const weightedGroups = SKILL_GROUPS.filter((group) => groups[group] != null)
  const totalWeight = weightedGroups.reduce((sum, group) => sum + snapshot.weights[group], 0)
  const overall = totalWeight
    ? weightedGroups.reduce((sum, group) => sum + snapshot.weights[group] * (groups[group] ?? 0), 0) /
      totalWeight
    : null
  return { overall, groups, skills }
}

export function overallNote(student: Student): string {
  if (student.overall == null) {
    return ""
  }
  if (student.facilitatorScore != null) {
    return `facilitator ${formatNumber(student.facilitatorScore)} × ${INDEX_WEIGHT_LABEL.facilitator} + index ${formatNumber(student.index)} × ${INDEX_WEIGHT_LABEL.index}`
  }
  return "index only · facilitator mark pending"
}

export function runResult(run: StudentRun): { label: string; tone: Tone } {
  if (!run.completed) {
    if (run.status === "active" && run.memberAtEnd) {
      return { label: "In progress", tone: "neutral" }
    }
    return { label: run.memberAtEnd ? "–" : "Left early", tone: "neutral" }
  }
  if (!run.assessed) {
    return { label: "Awaiting assessment", tone: "warning" }
  }
  if (run.passed) {
    return { label: "Passed", tone: "success" }
  }
  return { label: `Below ${snapshot.passMark}`, tone: "danger" }
}

function resolveNextStep(student: Student): { kind: NextStepKind; label: string; tone: Tone } {
  if (student.labCompleted) {
    return { kind: "Lab completed", label: "Lab completed", tone: "success" }
  }
  const activeRun = student.history.find((entry) => entry.status === "active" && entry.memberAtEnd)
  if (activeRun) {
    return {
      kind: "In training",
      label: `In training · ${runTitle(activeRun.runCode)}`,
      tone: "neutral",
    }
  }
  const latestCompleted = historyNewestFirst(student).find((entry) => entry.completed)
  if (!latestCompleted) {
    return { kind: "Not started", label: "Not started a scenario yet", tone: "neutral" }
  }
  if (!latestCompleted.assessed) {
    return {
      kind: "Awaiting assessment",
      label: `Awaiting assessment · ${runTitle(latestCompleted.runCode)}`,
      tone: "warning",
    }
  }
  const latestLevel = runsByCode[latestCompleted.runCode]?.level
  if (!latestCompleted.passed && latestLevel && REQUIRED_LEVELS.includes(latestLevel)) {
    return {
      kind: "Retake",
      label: `Retake ${latestLevel} on another project`,
      tone: "danger",
    }
  }
  const neededLevel = REQUIRED_LEVELS.find((level) => !student.passedLevels.includes(level))
  if (!neededLevel) {
    return { kind: "Lab completed", label: "Lab completed", tone: "success" }
  }
  const attemptedNeeded = student.history.some(
    (entry) => entry.completed && runsByCode[entry.runCode]?.level === neededLevel,
  )
  return attemptedNeeded
    ? { kind: "Retake", label: `Retake ${neededLevel} on another project`, tone: "danger" }
    : { kind: "Ready for next level", label: `Ready for ${neededLevel}`, tone: "success" }
}

export function nextStepKind(student: Student): NextStepKind {
  return resolveNextStep(student).kind
}

export function nextStep(student: Student): { label: string; tone: Tone } {
  const { label, tone } = resolveNextStep(student)
  return { label, tone }
}

function levelProgressEntry(
  student: Student,
  level: Level,
): { level: Level; optional: boolean; label: string; tone: Tone } {
  const optional = !REQUIRED_LEVELS.includes(level)
  const levelRuns = student.history.filter((entry) => runsByCode[entry.runCode]?.level === level)
  if (levelRuns.some((entry) => entry.passed)) {
    return { level, optional, label: "passed", tone: "success" }
  }
  if (levelRuns.some((entry) => entry.status === "active" && entry.memberAtEnd)) {
    return { level, optional, label: "in progress", tone: "info" }
  }
  if (levelRuns.some((entry) => entry.completed && !entry.assessed)) {
    return { level, optional, label: "awaiting assessment", tone: "warning" }
  }
  if (levelRuns.some((entry) => entry.completed)) {
    return { level, optional, label: `below ${snapshot.passMark} · retake`, tone: "danger" }
  }
  return { level, optional, label: "not started", tone: "neutral" }
}

export function levelProgress(
  student: Student,
): { level: Level; optional: boolean; label: string; tone: Tone }[] {
  const visibleLevels = ALL_LEVELS.filter(
    (level) =>
      REQUIRED_LEVELS.includes(level) ||
      student.history.some((entry) => runsByCode[entry.runCode]?.level === level) ||
      level === "AI",
  )
  return visibleLevels.map((level) => levelProgressEntry(student, level))
}
