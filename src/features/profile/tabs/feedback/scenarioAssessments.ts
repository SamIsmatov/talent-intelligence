import type { RubricRow } from "@/components/visuals/RubricMatrix"
import { snapshot } from "@/data"
import { runTitle } from "@/domain/runs"
import { formatDay } from "@/lib/format"
import type { Criterion, Student, Tone } from "@/types"

const LEVEL_TONE: Record<string, Tone> = {
  Exemplary: "success",
  Proficient: "info",
  Developing: "warning",
  Beginning: "danger",
}

function criterionTitle(criterion: Criterion): string {
  const cap = criterion.cappedByGate ? `Capped by ${criterion.cappedByGate}` : null
  return [criterion.justification, cap].filter(Boolean).join(" · ")
}

/** The rubric of every assessed scenario of the student, oldest first. */
export function buildRubricMatrix(student: Student): { criteria: string[]; rows: RubricRow[] } {
  const completedCodes = student.history.filter((entry) => entry.completed).map((entry) => entry.runCode)
  const levels = snapshot.criteria.filter((criterion) => completedCodes.includes(criterion.runCode))
  const criteria = [...new Set(levels.map((criterion) => criterion.name))]

  const rows = snapshot.assessments
    .filter((assessment) => completedCodes.includes(assessment.runCode))
    .sort((first, second) => first.assessedOn.localeCompare(second.assessedOn))
    .map(({ runCode, assessedOn, summary }) => ({
      key: runCode,
      label: runTitle(runCode),
      detail: formatDay(assessedOn),
      summary,
      cells: criteria.map((name) => {
        const criterion = levels.find((item) => item.runCode === runCode && item.name === name)
        if (!criterion) return null
        return {
          level: criterion.level,
          tone: LEVEL_TONE[criterion.level] ?? "neutral",
          title: criterionTitle(criterion),
        }
      }),
    }))

  return { criteria, rows }
}
