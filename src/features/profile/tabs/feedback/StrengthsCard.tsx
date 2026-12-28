import { SectionCard } from "@/components/cards/SectionCard"
import { SkillList } from "@/components/data-display/SkillList"
import { strengths } from "@/domain/scoring"
import type { Student } from "@/types"

export interface StrengthsCardProps {
  student: Student
}

export function StrengthsCard({ student }: StrengthsCardProps) {
  return (
    <SectionCard title="Strengths" info="Assessed areas scoring 70 or more">
      <SkillList skills={strengths(student)} emptyText="No assessed area at 70 or more yet." />
    </SectionCard>
  )
}
