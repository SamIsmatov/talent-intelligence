import { SectionCard } from "@/components/cards/SectionCard"
import { SkillList } from "@/components/data-display/SkillList"
import { Heading } from "@/components/text/Heading"
import { developmentAreas, strengths } from "@/domain/scoring"
import type { Student } from "@/types"

export interface StrengthsDevelopmentCardProps {
  student: Student
}

export function StrengthsDevelopmentCard({ student }: StrengthsDevelopmentCardProps) {
  return (
    <SectionCard
      title="Strengths & development"
      info="From assessed scenarios. Strength: 70 or more. Development area: under 60."
    >
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Heading level="sub">Key strengths</Heading>
          <SkillList skills={strengths(student)} emptyText="No assessed area at 70 or more yet." />
        </div>
        <div className="flex flex-col gap-2">
          <Heading level="sub">Development areas</Heading>
          <SkillList skills={developmentAreas(student)} emptyText="No assessed area under 60." />
        </div>
      </div>
    </SectionCard>
  )
}
