import type { Student } from "@/types"
import { AttendanceCard } from "./communication/AttendanceCard"
import { CollaborationCard } from "./communication/CollaborationCard"
import { CommunicationCard } from "./communication/CommunicationCard"

export interface CommunicationTabProps {
  student: Student
}

export function CommunicationTab({ student }: CommunicationTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grow grid-cols-1 gap-4 @2xl:grid-cols-2">
        <CommunicationCard student={student} />
        <CollaborationCard student={student} />
      </div>
      <AttendanceCard student={student} />
    </div>
  )
}
