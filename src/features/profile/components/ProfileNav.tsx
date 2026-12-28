import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { IconLink } from "@/components/entities/IconLink"
import { StudentPicker } from "@/components/entities/StudentPicker"
import { Toolbar } from "@/components/layout/Toolbar"
import { Text } from "@/components/text/Text"
import { paths } from "@/config/paths"
import { getProfileNavigation, studentsByName } from "@/features/profile/lib/profileNavigation"
import { usePageFilters } from "@/store/usePageFilters"
import type { Student } from "@/types"

export interface ProfileNavProps {
  student: Student
}

export function ProfileNav({ student }: ProfileNavProps) {
  const navigate = useNavigate()
  const { filters } = usePageFilters("students")
  const { previous, next, positionText } = getProfileNavigation(student, filters)

  return (
    <Toolbar>
      <IconLink icon={ArrowLeft} label="All students" to={paths.students} viewTransition />
      <StudentPicker
        label="Student"
        students={studentsByName()}
        value={student}
        onChange={(picked) => navigate(paths.student(picked.id))}
      />
      <div className="ml-auto flex items-center gap-1">
        <Text variant="muted" as="span">
          {positionText}
        </Text>
        <IconLink
          icon={ChevronLeft}
          label={previous ? `Previous: ${previous.name}` : "No previous student"}
          to={previous && paths.student(previous.id)}
        />
        <IconLink
          icon={ChevronRight}
          label={next ? `Next: ${next.name}` : "No next student"}
          to={next && paths.student(next.id)}
        />
      </div>
    </Toolbar>
  )
}
