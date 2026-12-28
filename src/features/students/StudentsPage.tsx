import { useState } from "react"
import { OptionMenu } from "@/components/data-display/OptionMenu"
import { PageLayout } from "@/components/layout/PageLayout"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { usePageFilters } from "@/store/usePageFilters"
import { StudentDirectory } from "./components/StudentDirectory"
import { sortStudentsBy, STUDENT_SORT_OPTIONS, type StudentSortKey } from "./lib/studentSort"

const DIRECTORY_NOTES = [
  "Overall is shown only for students with assessed evidence; others show n/a, not zero.",
  "Active = member of a running scenario now (not enrollment).",
]

export function StudentsPage() {
  const { filters } = usePageFilters("students")
  const [sortBy, setSortBy] = useState<StudentSortKey>("readiness")
  const { students: filteredStudents } = filterView(filters)
  const students = sortStudentsBy(filteredStudents, sortBy)

  return (
    <PageLayout
      page="students"
      className="content-start"
      filterSummary={`${students.length} of ${snapshot.students.length} students`}
      notes={DIRECTORY_NOTES}
      controls={
        <OptionMenu label="Sort" options={STUDENT_SORT_OPTIONS} value={sortBy} onChange={setSortBy} />
      }
    >
      <StudentDirectory students={students} />
    </PageLayout>
  )
}
