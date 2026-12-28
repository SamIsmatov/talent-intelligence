import { MotionList } from "@/components/motion/MotionList"
import type { Student } from "@/types"
import { CompareStudentCard } from "./CompareStudentCard"

export interface CompareHeadRowProps {
  students: Student[]
}

const GRID_CLASS_BY_COUNT: Record<number, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
}

export function CompareHeadRow({ students }: CompareHeadRowProps) {
  const gridClass = GRID_CLASS_BY_COUNT[students.length] ?? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"

  return (
    <MotionList
      items={students}
      itemKey={(student: Student) => student.id}
      className={`grid gap-4 ${gridClass}`}
      render={(student: Student) => <CompareStudentCard student={student} />}
    />
  )
}
