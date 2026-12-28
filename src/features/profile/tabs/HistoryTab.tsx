import type { Student } from "@/types"
import { ProgressOverTimeCard } from "./history/ProgressOverTimeCard"
import { ScenariosHistoryCard } from "./history/ScenariosHistoryCard"

export interface HistoryTabProps {
  student: Student
}

export function HistoryTab({ student }: HistoryTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grow grid-cols-1">
        <ProgressOverTimeCard student={student} />
      </div>
      <ScenariosHistoryCard student={student} />
    </div>
  )
}
