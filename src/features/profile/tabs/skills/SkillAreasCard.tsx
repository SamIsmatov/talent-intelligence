import { SectionCard } from "@/components/cards/SectionCard"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { ProgressRow } from "@/components/data-display/ProgressRow"
import { Heading } from "@/components/text/Heading"
import { snapshot } from "@/data"
import { SKILL_GROUPS } from "@/domain/scoring"
import { skillBarTone } from "@/features/profile/lib/profileMetrics"
import { formatNumber } from "@/lib/format"
import type { Student } from "@/types"

export interface SkillAreasCardProps {
  student: Student
}

export function SkillAreasCard({ student }: SkillAreasCardProps) {
  return (
    <SectionCard
      title="Scores"
      info="0 to 100, from completed scenarios. n/a means not assessed. The groups make up the KPI index, with the weights shown."
    >
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex flex-1 flex-col justify-evenly gap-2">
          {student.skills.map((skill) => (
            <ProgressRow
              key={skill.area}
              label={skill.area}
              value={skill.score}
              display={skill.score == null ? <NotAvailable /> : formatNumber(skill.score)}
              tone={skillBarTone(skill.score)}
            />
          ))}
        </div>
        <div className="flex flex-1 flex-col justify-evenly gap-2">
          <Heading level="sub">Groups</Heading>
          {SKILL_GROUPS.map((group) => {
            const groupScore = student.groups[group]
            return (
              <ProgressRow
                key={group}
                label={group}
                hint={`${snapshot.weights[group]}%`}
                value={groupScore}
                display={groupScore == null ? <NotAvailable /> : formatNumber(groupScore)}
                tone={skillBarTone(groupScore)}
              />
            )
          })}
        </div>
      </div>
    </SectionCard>
  )
}
