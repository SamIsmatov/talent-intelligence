import { SectionCard } from "@/components/cards/SectionCard"
import { SkillList } from "@/components/data-display/SkillList"
import { developmentAreas } from "@/domain/scoring"
import type { Student } from "@/types"

export interface ImprovementAreasCardProps {
  student: Student
}

export function ImprovementAreasCard({ student }: ImprovementAreasCardProps) {
  return (
    <SectionCard title="Improvement areas" info="Assessed areas under 60">
      <SkillList skills={developmentAreas(student)} emptyText="No assessed area under 60." />
    </SectionCard>
  )
}
