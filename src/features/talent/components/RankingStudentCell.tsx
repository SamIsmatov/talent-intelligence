import { PmBadge } from "@/components/badges/PmBadge"
import { StudentLink } from "@/components/entities/StudentLink"
import type { Student } from "@/types"

export interface RankingStudentCellProps {
  student: Student
}

export function RankingStudentCell({ student }: RankingStudentCellProps) {
  return (
    <div className="flex items-center gap-1.5">
      <StudentLink student={student} />
      <PmBadge student={student} />
    </div>
  )
}
