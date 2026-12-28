import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { SectionCard } from "@/components/cards/SectionCard"
import { IconLink } from "@/components/entities/IconLink"
import { StudentPicker } from "@/components/entities/StudentPicker"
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
    <SectionCard>
      <div className="flex flex-1 items-center justify-between gap-4">
        <IconLink icon={ArrowLeft} label="All students" to={paths.students} viewTransition />
        <div className="flex items-center gap-1">
          <IconLink
            icon={ChevronLeft}
            label={previous ? `Previous: ${previous.name}` : "No previous student"}
            to={previous && paths.student(previous.id)}
          />
          <Text variant="muted" as="span">
            {positionText}
          </Text>
          <IconLink
            icon={ChevronRight}
            label={next ? `Next: ${next.name}` : "No next student"}
            to={next && paths.student(next.id)}
          />
        </div>
        <StudentPicker
          key={student.id}
          label="Find student"
          icon={Search}
          students={studentsByName()}
          value={null}
          onChange={(picked) => navigate(paths.student(picked.id))}
        />
      </div>
    </SectionCard>
  )
}
