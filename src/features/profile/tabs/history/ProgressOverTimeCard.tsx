import { SectionCard } from "@/components/cards/SectionCard"
import { SprintProgress } from "@/components/visuals/SprintProgress"
import { scenarioProgress } from "@/domain/progress"
import type { Student } from "@/types"

export interface ProgressOverTimeCardProps {
  student: Student
}

export function ProgressOverTimeCard({ student }: ProgressOverTimeCardProps) {
  return (
    <SectionCard title="Progress over time" info="Own KPI index by sprint, per scenario">
      <SprintProgress rows={scenarioProgress(student)} />
    </SectionCard>
  )
}
