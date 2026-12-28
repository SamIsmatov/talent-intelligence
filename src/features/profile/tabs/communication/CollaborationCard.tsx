import { SectionCard } from "@/components/cards/SectionCard"
import { KpiTable } from "@/components/data-display/KpiTable"
import type { Student } from "@/types"
import { COLLABORATION_KPI_CODES } from "./communicationKpis"

export interface CollaborationCardProps {
  student: Student
}

export function CollaborationCard({ student }: CollaborationCardProps) {
  return (
    <SectionCard title="Collaboration" info="Peer reviews and help given to teammates">
      <KpiTable student={student} codes={COLLABORATION_KPI_CODES} />
    </SectionCard>
  )
}
