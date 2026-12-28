import type { Student } from "@/types"
import { DevelopmentGoalsCard } from "./feedback/DevelopmentGoalsCard"
import { ImprovementAreasCard } from "./feedback/ImprovementAreasCard"
import { MentorFeedbackCard } from "./feedback/MentorFeedbackCard"
import { ScenarioAssessmentsCard } from "./feedback/ScenarioAssessmentsCard"
import { StrengthsCard } from "./feedback/StrengthsCard"

export interface FeedbackTabProps {
  student: Student
}

export function FeedbackTab({ student }: FeedbackTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        <MentorFeedbackCard />
        <ScenarioAssessmentsCard student={student} />
        <StrengthsCard student={student} />
        <ImprovementAreasCard student={student} />
      </div>
      <DevelopmentGoalsCard student={student} />
    </div>
  )
}
