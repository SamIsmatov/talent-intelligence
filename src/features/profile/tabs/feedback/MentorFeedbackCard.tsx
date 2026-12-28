import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"

export function MentorFeedbackCard() {
  return (
    <SectionCard title="Mentor feedback" info="Individual evaluation by a mentor">
      <EmptyState>No mentor feedback yet.</EmptyState>
    </SectionCard>
  )
}
