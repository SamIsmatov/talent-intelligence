import { SectionCard } from "@/components/cards/SectionCard"
import { KpiTable } from "@/components/data-display/KpiTable"
import type { Student } from "@/types"
import { COMMUNICATION_KPI_CODES } from "./communicationKpis"

export interface CommunicationCardProps {
  student: Student
}

export function CommunicationCard({ student }: CommunicationCardProps) {
  return (
    <SectionCard title="Communication" info="Stand-ups, ticket updates, demos and blockers">
      <KpiTable student={student} codes={COMMUNICATION_KPI_CODES} />
    </SectionCard>
  )
}
