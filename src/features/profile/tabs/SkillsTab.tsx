import { SkillAreasCard } from "@/features/profile/tabs/skills/SkillAreasCard"
import { SkillEvidenceCard } from "@/features/profile/tabs/skills/SkillEvidenceCard"
import { SkillProfileCard } from "@/features/profile/tabs/skills/SkillProfileCard"
import type { Student } from "@/types"

export interface SkillsTabProps {
  student: Student
}

export function SkillsTab({ student }: SkillsTabProps) {
  return (
    <div className="flex flex-col gap-4 fit:min-h-full">
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        <SkillAreasCard student={student} />
        <SkillProfileCard student={student} />
      </div>
      <SkillEvidenceCard student={student} />
    </div>
  )
}
