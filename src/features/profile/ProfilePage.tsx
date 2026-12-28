import { useState } from "react"
import { Navigate, useParams } from "react-router-dom"
import { PageLayout } from "@/components/layout/PageLayout"
import { SwapView } from "@/components/motion/SwapView"
import { paths } from "@/config/paths"
import { studentsById } from "@/data"
import { ProfileIdentityCard } from "@/features/profile/components/ProfileIdentityCard"
import { ProfileNav } from "@/features/profile/components/ProfileNav"
import { ProfileSummaryCard } from "@/features/profile/components/ProfileSummaryCard"
import { ProfileTabs } from "@/features/profile/components/ProfileTabs"
import { getNavigationDirection } from "@/features/profile/lib/profileNavigation"
import { usePageFilters } from "@/store/usePageFilters"

export function ProfilePage() {
  const { studentId } = useParams()
  const { filters } = usePageFilters("students")
  const student = studentId ? studentsById[studentId] : undefined
  const [transition, setTransition] = useState<{ studentId: string; direction: 1 | -1 | 0 }>({
    studentId: student?.id ?? "",
    direction: 0,
  })

  if (!student) {
    return <Navigate to={paths.students} replace />
  }

  if (transition.studentId !== student.id) {
    setTransition({
      studentId: student.id,
      direction: getNavigationDirection(transition.studentId, student.id, filters),
    })
  }

  return (
    <PageLayout page="profile" className="fit:grid-rows-[max-content_minmax(0,1fr)]">
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_max-content]">
        <SwapView viewKey={student.id} direction={transition.direction}>
          <ProfileIdentityCard student={student} />
        </SwapView>
        <div className="order-first md:order-none">
          <ProfileNav student={student} />
        </div>
      </div>
      <div className="grid min-h-0 min-w-0 fit:h-full *:min-h-0 *:fit:h-full">
        <SwapView viewKey={student.id} direction={transition.direction}>
          <div className="grid min-h-0 min-w-0 grid-cols-1 gap-4 fit:h-full fit:grid-cols-[280px_minmax(0,1fr)] fit:grid-rows-[minmax(0,1fr)]">
            <div className="min-h-0 fit:h-full">
              <ProfileSummaryCard key={student.id} student={student} />
            </div>
            <ProfileTabs student={student} />
          </div>
        </SwapView>
      </div>
    </PageLayout>
  )
}
