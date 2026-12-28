import type { Student } from "@/types"
import { ExperienceEvidenceCard } from "./technical/ExperienceEvidenceCard"
import { TaskDeliveryCard } from "./technical/TaskDeliveryCard"
import { TechnicalEvidenceCard } from "./technical/TechnicalEvidenceCard"

export interface TechnicalTabProps {
  student: Student
}

export function TechnicalTab({ student }: TechnicalTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <TechnicalEvidenceCard student={student} />
        <TaskDeliveryCard student={student} />
      </div>
      <ExperienceEvidenceCard student={student} />
    </div>
  )
}
