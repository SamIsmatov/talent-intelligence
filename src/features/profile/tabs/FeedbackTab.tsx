import type { Student } from "@/types"
import { DevelopmentGoalsCard } from "./feedback/DevelopmentGoalsCard"
import { MentorFeedbackCard } from "./feedback/MentorFeedbackCard"
import { ScenarioAssessmentsCard } from "./feedback/ScenarioAssessmentsCard"

export interface FeedbackTabProps {
  student: Student
}

export function FeedbackTab({ student }: FeedbackTabProps) {
  return (
    <div className="flex flex-col gap-4 fit:min-h-full">
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        <DevelopmentGoalsCard student={student} />
        <MentorFeedbackCard />
      </div>
      <div className="grid grow">
        <ScenarioAssessmentsCard student={student} />
      </div>
    </div>
  )
}
