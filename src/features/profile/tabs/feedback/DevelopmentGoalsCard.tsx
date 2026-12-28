import { SectionCard } from "@/components/cards/SectionCard"
import { BulletList } from "@/components/data-display/BulletList"
import { EmptyState } from "@/components/data-display/EmptyState"
import type { Student } from "@/types"
import { developmentGoals } from "./developmentGoals"

export interface DevelopmentGoalsCardProps {
  student: Student
}

export function DevelopmentGoalsCard({ student }: DevelopmentGoalsCardProps) {
  const goals = developmentGoals(student)

  return (
    <SectionCard
      title="Development goals"
      info="What is missing for Proficient: Easy, Medium and Hard passed, Technical 70, overall 75. Not mentor advice."
    >
      {goals.length > 0 ? (
        <BulletList items={goals} />
      ) : (
        <EmptyState>No gap to the Proficient rules.</EmptyState>
      )}
    </SectionCard>
  )
}
