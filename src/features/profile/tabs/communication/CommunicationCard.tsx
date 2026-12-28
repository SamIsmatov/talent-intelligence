import { SectionCard } from "@/components/cards/SectionCard"
import { KpiBars } from "@/components/data-display/KpiBars"
import type { Student } from "@/types"
import { COMMUNICATION_KPI_CODES } from "./communicationKpis"

export interface CommunicationCardProps {
  student: Student
}

export function CommunicationCard({ student }: CommunicationCardProps) {
  return (
    <SectionCard title="Communication" info="Stand-ups, ticket updates, demos and blockers">
      <KpiBars student={student} codes={COMMUNICATION_KPI_CODES} />
    </SectionCard>
  )
}
