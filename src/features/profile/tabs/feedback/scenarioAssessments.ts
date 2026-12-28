import type { RubricColumn, RubricRow } from "@/components/visuals/RubricMatrix"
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
export function buildRubricMatrix(student: Student): { columns: RubricColumn[]; rows: RubricRow[] } {
  const completedCodes = student.history.filter((entry) => entry.completed).map((entry) => entry.runCode)
  const assessments = snapshot.assessments
    .filter((assessment) => completedCodes.includes(assessment.runCode))
    .sort((first, second) => first.assessedOn.localeCompare(second.assessedOn))
  const criteria = snapshot.criteria.filter((criterion) => completedCodes.includes(criterion.runCode))
  const names = [...new Set(criteria.map((criterion) => criterion.name))]

  return {
    columns: assessments.map((assessment) => ({
      key: assessment.runCode,
      label: runTitle(assessment.runCode),
      detail: formatDay(assessment.assessedOn),
      summary: assessment.summary,
    })),
    rows: names.map((name) => ({
      name,
      cells: assessments.map(({ runCode }) => {
        const criterion = criteria.find((item) => item.runCode === runCode && item.name === name)
        if (!criterion) return null
        return {
          level: criterion.level,
          tone: LEVEL_TONE[criterion.level] ?? "neutral",
          title: criterionTitle(criterion),
        }
      }),
    })),
  }
}
