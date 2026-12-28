import type { Student } from "@/types"
import { ProgressionCard } from "./history/ProgressionCard"
import { ProgressOverTimeCard } from "./history/ProgressOverTimeCard"
import { ScenariosHistoryCard } from "./history/ScenariosHistoryCard"

export interface HistoryTabProps {
  student: Student
}

export function HistoryTab({ student }: HistoryTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <ProgressionCard student={student} />
      <ScenariosHistoryCard student={student} />
      <ProgressOverTimeCard student={student} />
    </div>
  )
}
