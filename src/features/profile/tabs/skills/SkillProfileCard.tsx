import { SectionCard } from "@/components/cards/SectionCard"
import { SkillRadarChart } from "@/components/charts/SkillRadarChart"
import type { Student } from "@/types"

export interface SkillProfileCardProps {
  student: Student
}

export function SkillProfileCard({ student }: SkillProfileCardProps) {
  return (
    <SectionCard title="Skill profile" info="Gaps in the shape are not assessed, not zero" fill>
      <SkillRadarChart
        data={student.skills.map((skill) => ({ label: skill.area, value: skill.score }))}
        label="Skill profile"
        height="tall"
      />
    </SectionCard>
  )
}
