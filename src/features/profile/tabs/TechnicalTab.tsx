import type { Student } from "@/types"
import { ExperienceEvidenceCard } from "./technical/ExperienceEvidenceCard"
import { TaskDeliveryCard } from "./technical/TaskDeliveryCard"
import { TechnicalEvidenceCard } from "./technical/TechnicalEvidenceCard"

export interface TechnicalTabProps {
  student: Student
}

export function TechnicalTab({ student }: TechnicalTabProps) {
  return (
    <div className="flex flex-col gap-4 fit:min-h-full">
      <div className="grid grow grid-cols-1 gap-4 @2xl:grid-cols-2">
        <TechnicalEvidenceCard student={student} />
        <TaskDeliveryCard student={student} />
      </div>
      <ExperienceEvidenceCard student={student} />
    </div>
  )
}
