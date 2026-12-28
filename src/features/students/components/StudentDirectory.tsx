import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { MotionList } from "@/components/motion/MotionList"
import { StudentCard } from "@/components/visuals/StudentCard"
import type { Student } from "@/types"

export interface StudentDirectoryProps {
  students: Student[]
}

export function StudentDirectory({ students }: StudentDirectoryProps) {
  if (students.length === 0) {
    return (
      <SectionCard>
        <EmptyState>No student matches the filters.</EmptyState>
      </SectionCard>
    )
  }

  return (
    <MotionList
      items={students}
      itemKey={(student: Student) => student.id}
      render={(student: Student) => <StudentCard student={student} />}
      as="div"
      className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-4"
    />
  )
}
