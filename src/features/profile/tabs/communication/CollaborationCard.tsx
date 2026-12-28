import { SectionCard } from "@/components/cards/SectionCard"
import { KpiBars } from "@/components/data-display/KpiBars"
import type { Student } from "@/types"
import { COLLABORATION_KPI_CODES } from "./communicationKpis"

export interface CollaborationCardProps {
  student: Student
}

export function CollaborationCard({ student }: CollaborationCardProps) {
  return (
    <SectionCard title="Collaboration" info="Peer reviews and help given to teammates">
      <KpiBars student={student} codes={COLLABORATION_KPI_CODES} />
    </SectionCard>
  )
}
