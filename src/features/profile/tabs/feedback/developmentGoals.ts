import { REQUIRED_LEVELS } from "@/domain/runs"
import { formatNumber, formatPercent } from "@/lib/format"
import type { Student } from "@/types"

export function developmentGoals(student: Student): string[] {
  const missingLevels = REQUIRED_LEVELS.filter((level) => !student.passedLevels.includes(level)).map(
    (level) => `Pass ${level}`,
  )

  const technicalGap =
    student.groups.Technical != null && student.groups.Technical < 70
      ? [`Technical ${formatNumber(student.groups.Technical)} → 70`]
      : []

  const overallGap =
    student.overall != null && student.overall < 75
      ? [`Overall score ${formatNumber(student.overall, 1)} → 75`]
      : []

  const missingWeightedAreas =
    student.skills
      .filter((skill) => skill.group != null && skill.score == null)
      .map((skill) => skill.area)
      .join(", ") || "–"

  const coverageGap =
    student.coverage < 1
      ? [`Evidence ${formatPercent(student.coverage)}, missing: ${missingWeightedAreas}`]
      : []

  const blockerGoals = student.blockers.map((blocker) => `Resolve: ${blocker}`)

  return [...missingLevels, ...technicalGap, ...overallGap, ...coverageGap, ...blockerGoals]
}
