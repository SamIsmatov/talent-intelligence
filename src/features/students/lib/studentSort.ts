import { sortStudents } from "@/domain/students"
import { parseUtc } from "@/lib/format"
import type { Student } from "@/types"

export type StudentSortKey = "readiness" | "overall" | "name" | "activity"

export const STUDENT_SORT_OPTIONS: { value: StudentSortKey; label: string }[] = [
  { value: "readiness", label: "Readiness" },
  { value: "overall", label: "Overall score" },
  { value: "name", label: "Name" },
  { value: "activity", label: "Last activity" },
]

function lastActivityTime(student: Student): number | null {
  return student.current.lastActivity ? parseUtc(student.current.lastActivity) : null
}

export function sortStudentsBy(students: Student[], sortBy: StudentSortKey): Student[] {
  const base = sortStudents(students)
  if (sortBy === "readiness") return base
  if (sortBy === "name") return base.sort((first, second) => first.name.localeCompare(second.name))
  if (sortBy === "overall") {
    return base.sort((first, second) => {
      if (first.overall == null && second.overall == null) return 0
      if (first.overall == null) return 1
      if (second.overall == null) return -1
      return second.overall - first.overall
    })
  }
  return base.sort((first, second) => {
    const firstTime = lastActivityTime(first)
    const secondTime = lastActivityTime(second)
    if (firstTime == null && secondTime == null) return 0
    if (firstTime == null) return 1
    if (secondTime == null) return -1
    return secondTime - firstTime
  })
}
