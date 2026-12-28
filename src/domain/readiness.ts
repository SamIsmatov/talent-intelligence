import { snapshot } from "@/data"
import { formatNumber } from "@/lib/format"
import type { Student } from "@/types"
import { REQUIRED_LEVELS } from "./runs"
import { hasEvidence } from "./students"

const PROFICIENT_SCORE = 75
const PROFICIENT_TECHNICAL = 70

export interface ReadinessRule {
  key: "score" | "technical" | "levels" | "blockers"
  label: string
  value: number | null
  target: number
  display: string
  met: boolean
  gap: string | null
}

function pointsGap(target: number, value: number): string {
  const diff = Number((target - value).toFixed(1))
  return diff === 1 ? "1 point" : `${diff} points`
}

function formatBlocker(blocker: string): string {
  return blocker.replace(/\b1\s+(.+?)\(s\)/g, "1 $1").replace(/\(s\)/g, "s")
}

export function readinessRules(student: Student): ReadinessRule[] {
  const scoreMet = student.overall != null && student.overall >= PROFICIENT_SCORE
  const techValue = student.groups.Technical
  const techMet = techValue != null && techValue >= PROFICIENT_TECHNICAL
  const passedRequired = REQUIRED_LEVELS.filter((level) => student.passedLevels.includes(level))
  const missingLevels = REQUIRED_LEVELS.filter((level) => !student.passedLevels.includes(level))
  const levelsMet = missingLevels.length === 0
  const blockersMet = student.blockers.length === 0

  return [
    {
      key: "score",
      label: "Overall score",
      value: student.overall,
      target: PROFICIENT_SCORE,
      display: formatNumber(student.overall, 1),
      met: scoreMet,
      gap: scoreMet
        ? null
        : student.overall == null
          ? "No evidence yet"
          : pointsGap(PROFICIENT_SCORE, student.overall),
    },
    {
      key: "technical",
      label: "Technical",
      value: techValue,
      target: PROFICIENT_TECHNICAL,
      display: formatNumber(techValue, 1),
      met: techMet,
      gap: techMet
        ? null
        : techValue == null
          ? "No evidence yet"
          : pointsGap(PROFICIENT_TECHNICAL, techValue),
    },
    {
      key: "levels",
      label: "Required levels",
      value: passedRequired.length,
      target: REQUIRED_LEVELS.length,
      display: `${passedRequired.length} / ${REQUIRED_LEVELS.length}`,
      met: levelsMet,
      gap: levelsMet ? null : missingLevels.join(", "),
    },
    {
      key: "blockers",
      label: "No blockers",
      value: student.blockers.length,
      target: 0,
      display: String(student.blockers.length),
      met: blockersMet,
      gap: blockersMet ? null : student.blockers.map(formatBlocker).join(", "),
    },
  ]
}

const GAP_CHECKS: { label: string; misses: (student: Student) => boolean }[] = [
  {
    label: `Technical under ${PROFICIENT_TECHNICAL}`,
    misses: (student) => student.groups.Technical == null || student.groups.Technical < PROFICIENT_TECHNICAL,
  },
  {
    label: `Score under ${PROFICIENT_SCORE}`,
    misses: (student) => student.overall == null || student.overall < PROFICIENT_SCORE,
  },
  ...REQUIRED_LEVELS.map((level) => ({
    label: `${level} not passed`,
    misses: (student: Student) => !student.passedLevels.includes(level),
  })),
  {
    label: "Open blocker",
    misses: (student) => student.blockers.length > 0,
  },
]

export function readinessGaps(students: Student[]): { label: string; count: number; students: Student[] }[] {
  const candidates = students.filter((student) => hasEvidence(student) && student.readiness !== "Proficient")

  return GAP_CHECKS.map((check) => {
    const matching = candidates.filter(check.misses)
    return { label: check.label, count: matching.length, students: matching }
  })
    .filter((entry) => entry.count > 0)
    .sort((first, second) => second.count - first.count || first.label.localeCompare(second.label))
}

function describeMissingRule(rule: ReadinessRule): string {
  switch (rule.key) {
    case "score":
      return `Score under ${PROFICIENT_SCORE} (${rule.gap})`
    case "technical":
      return `Technical under ${PROFICIENT_TECHNICAL} (${rule.gap})`
    case "levels":
      return `Needs ${rule.gap}`
    case "blockers":
      return rule.gap ?? "Open blocker"
  }
}

/** Every missing level counts, so "Needs Hard" is closer than "Needs Medium, Hard". */
function stepsMissing(student: Student): number {
  const levels = REQUIRED_LEVELS.filter((level) => !student.passedLevels.includes(level)).length
  return readinessRules(student).filter((rule) => !rule.met && rule.key !== "levels").length + levels
}

export function closestToProficient(
  students: Student[],
  limit: number,
): { student: Student; missing: string[] }[] {
  return students
    .filter((student) => hasEvidence(student) && student.readiness !== "Proficient")
    .map((student) => ({
      student,
      missing: readinessRules(student)
        .filter((rule) => !rule.met)
        .map(describeMissingRule),
    }))
    .sort(
      (first, second) =>
        stepsMissing(first.student) - stepsMissing(second.student) ||
        (second.student.overall ?? -1) - (first.student.overall ?? -1) ||
        first.student.name.localeCompare(second.student.name),
    )
    .slice(0, limit)
}

export function levelFunnel(students: Student[]): { label: string; count: number; note: string }[] {
  const completedCount = students.filter((student) => student.history.some((entry) => entry.completed)).length
  const passedCount = (level: (typeof REQUIRED_LEVELS)[number]) =>
    students.filter((student) => student.passedLevels.includes(level)).length
  const proficientCount = students.filter((student) => student.readiness === "Proficient").length

  return [
    { label: "Enrolled", count: students.length, note: "All students in view" },
    { label: "Completed a scenario", count: completedCount, note: "Finished at least 1 scenario" },
    { label: "Passed Easy", count: passedCount("Easy"), note: `Scored ${snapshot.passMark}+ on Easy` },
    {
      label: "Passed Medium",
      count: passedCount("Medium"),
      note: `Scored ${snapshot.passMark}+ on Medium`,
    },
    { label: "Passed Hard", count: passedCount("Hard"), note: `Scored ${snapshot.passMark}+ on Hard` },
    {
      label: "Proficient",
      count: proficientCount,
      note: `Score ${PROFICIENT_SCORE}+, Tech ${PROFICIENT_TECHNICAL}+, 3 levels, no blocker`,
    },
  ]
}
