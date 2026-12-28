import { SectionCard } from "@/components/cards/SectionCard"
import { KpiTable } from "@/components/data-display/KpiTable"
import type { Student } from "@/types"
import { TECHNICAL_KPI_CODES } from "./technicalData"

export interface TechnicalEvidenceCardProps {
  student: Student
}

export function TechnicalEvidenceCard({ student }: TechnicalEvidenceCardProps) {
  return (
    <SectionCard
      title="Technical evidence"
      info="Delivery, quality and review KPIs, averaged over completed scenarios"
    >
      <KpiTable student={student} codes={TECHNICAL_KPI_CODES} />
    </SectionCard>
  )
}
