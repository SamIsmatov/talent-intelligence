import { Link } from "react-router-dom"
import { PmBadge } from "@/components/badges/PmBadge"
import { ReadinessBadge } from "@/components/badges/ReadinessBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { StudentAvatar } from "@/components/entities/StudentAvatar"
import { Pressable } from "@/components/motion/Pressable"
import { SharedElement } from "@/components/motion/SharedElement"
import { useOpenTransition } from "@/components/motion/useOpenTransition"
import { Text } from "@/components/text/Text"
import { paths } from "@/config/paths"
import { isActive } from "@/domain/students"
import { plural } from "@/lib/format"
import type { Student } from "@/types"

export interface StudentCardProps {
  student: Student
}

/** Directory card; the whole card is one link so nothing inside links elsewhere. */
export function StudentCard({ student }: StudentCardProps) {
  const completedCount = student.history.filter((run) => run.completed).length
  const active = isActive(student)
  const to = paths.student(student.id)
  const transitionActive = useOpenTransition(to)

  return (
    <Pressable className="block min-w-0">
      <Link
        to={to}
        title={active ? "Active: in a running scenario" : "Not in a running scenario"}
        viewTransition
        className="flex h-full min-w-0 items-center gap-3 rounded-xl bg-card p-3.5 text-foreground no-underline transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SharedElement name="student-photo" active={transitionActive} className="shrink-0">
          <StudentAvatar name={student.name} size="sm" active={active} />
        </SharedElement>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <SharedElement name="student-name" active={transitionActive} className="flex min-w-0">
                <Text variant="strong" as="span" truncate title={student.name}>
                  {student.name}
                </Text>
              </SharedElement>
              <PmBadge student={student} />
            </div>
            <SharedElement name="student-score" active={transitionActive} className="shrink-0">
              <ScoreBadge
                value={student.overall}
                digits={1}
                title={student.overall == null ? "Insufficient evidence" : undefined}
              />
            </SharedElement>
          </div>
          <Text variant="caption" as="div" truncate>
            {student.currentTeam} · {plural(completedCount, "scenario")}
          </Text>
          <div className="flex items-center gap-1.5 pt-0.5">
            <ReadinessBadge readiness={student.readiness} />
          </div>
        </div>
      </Link>
    </Pressable>
  )
}
