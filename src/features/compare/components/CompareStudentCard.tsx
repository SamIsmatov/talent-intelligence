import { ReadinessBadge } from "@/components/badges/ReadinessBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { StudentAvatar } from "@/components/entities/StudentAvatar"
import { StudentLink } from "@/components/entities/StudentLink"
import { TeamLinks } from "@/components/entities/TeamLinks"
import { SharedElement } from "@/components/motion/SharedElement"
import { useOpenTransition } from "@/components/motion/useOpenTransition"
import { Text } from "@/components/text/Text"
import { paths } from "@/config/paths"
import { overallNote } from "@/domain/scoring"
import type { Student } from "@/types"

export interface CompareStudentCardProps {
  student: Student
}

export function CompareStudentCard({ student }: CompareStudentCardProps) {
  const opening = useOpenTransition(paths.student(student.id))

  return (
    <SectionCard>
      <div className="flex items-center gap-3">
        <SharedElement name="student-photo" active={opening} className="shrink-0">
          <StudentAvatar name={student.name} size="sm" />
        </SharedElement>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <SharedElement name="student-name" active={opening} className="flex min-w-0">
              <Text variant="strong" as="span" truncate>
                <StudentLink student={student} />
              </Text>
            </SharedElement>
            <SharedElement name="student-score" active={opening} className="shrink-0">
              <ScoreBadge value={student.overall} digits={1} title={overallNote(student) || undefined} />
            </SharedElement>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ReadinessBadge readiness={student.readiness} />
            <Text variant="caption" as="span">
              {student.teams.length > 0 ? (
                <TeamLinks codes={student.teams} />
              ) : (
                <NotAvailable>–</NotAvailable>
              )}
            </Text>
          </div>
        </div>
      </div>
    </SectionCard>
  )
}
