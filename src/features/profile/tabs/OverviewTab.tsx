import { SectionCard } from "@/components/cards/SectionCard"
import { CurrentActivity } from "@/features/profile/components/CurrentActivity"
import { LatestScenarioCard } from "@/features/profile/tabs/overview/LatestScenarioCard"
import { ProjectManagementCard } from "@/features/profile/tabs/overview/ProjectManagementCard"
import { StrengthsDevelopmentCard } from "@/features/profile/tabs/overview/StrengthsDevelopmentCard"
import type { Student } from "@/types"

export interface OverviewTabProps {
  student: Student
}

export function OverviewTab({ student }: OverviewTabProps) {
  return (
    <div className="flex flex-col gap-4 fit:min-h-full">
      <SectionCard title="Current activity" info="As of the last board snapshot">
        <CurrentActivity student={student} />
      </SectionCard>
      <StrengthsDevelopmentCard student={student} />
      <ProjectManagementCard student={student} />
      <LatestScenarioCard student={student} />
    </div>
  )
}
