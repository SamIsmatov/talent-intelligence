import { SectionCard } from "@/components/cards/SectionCard"
import type { Student } from "@/types"
import { ScenarioHistoryTable } from "./ScenarioHistoryTable"

export interface ScenariosHistoryCardProps {
  student: Student
}

export function ScenariosHistoryCard({ student }: ScenariosHistoryCardProps) {
  return (
    <SectionCard
      title="All scenarios"
      info="KPI index and facilitator mark are the student's own. The team score is only for context."
    >
      <ScenarioHistoryTable student={student} />
    </SectionCard>
  )
}
