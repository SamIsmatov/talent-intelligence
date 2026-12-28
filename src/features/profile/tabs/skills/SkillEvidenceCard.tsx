import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { KpiBars } from "@/components/data-display/KpiBars"
import { Heading } from "@/components/text/Heading"
import type { Student } from "@/types"

export interface SkillEvidenceCardProps {
  student: Student
}

export function SkillEvidenceCard({ student }: SkillEvidenceCardProps) {
  return (
    <SectionCard title="Evidence" info="The KPIs behind each skill score, from the lab's scoring model.">
      <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-2">
        {student.skills.map((skill) => (
          <div key={skill.area} className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Heading level="sub">{skill.area}</Heading>
              <ScoreBadge value={skill.score} />
            </div>
            <KpiBars student={student} codes={Object.keys(skill.evidence)} compact />
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
