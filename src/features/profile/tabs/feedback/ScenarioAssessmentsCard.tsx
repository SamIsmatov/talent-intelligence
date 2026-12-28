import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { RubricMatrix } from "@/components/visuals/RubricMatrix"
import type { Student } from "@/types"
import { buildRubricMatrix } from "./scenarioAssessments"

export interface ScenarioAssessmentsCardProps {
  student: Student
}

export function ScenarioAssessmentsCard({ student }: ScenarioAssessmentsCardProps) {
  const { columns, rows } = buildRubricMatrix(student)

  return (
    <SectionCard
      title="Scenario assessments"
      info="The facilitator's rubric for the whole team, scenario by scenario. Hover a level for the reason."
      fill
    >
      {columns.length === 0 ? (
        <EmptyState>No assessment yet.</EmptyState>
      ) : (
        <RubricMatrix columns={columns} rows={rows} />
      )}
    </SectionCard>
  )
}
