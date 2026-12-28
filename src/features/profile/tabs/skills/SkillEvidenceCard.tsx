import { SectionCard } from "@/components/cards/SectionCard"
import { Disclosure } from "@/components/data-display/Disclosure"
import { KpiTable } from "@/components/data-display/KpiTable"
import { formatNumber } from "@/lib/format"
import type { Student } from "@/types"

export interface SkillEvidenceCardProps {
  student: Student
}

export function SkillEvidenceCard({ student }: SkillEvidenceCardProps) {
  return (
    <SectionCard title="Evidence behind each score" info="KPI codes from the lab's scoring model">
      <div className="flex flex-col gap-2">
        {student.skills.map((skill) => (
          <Disclosure
            key={`${student.id}:${skill.area}`}
            title={`${skill.area} · ${skill.score == null ? "Not assessed" : formatNumber(skill.score)}`}
          >
            <KpiTable student={student} codes={Object.keys(skill.evidence)} />
          </Disclosure>
        ))}
      </div>
    </SectionCard>
  )
}
