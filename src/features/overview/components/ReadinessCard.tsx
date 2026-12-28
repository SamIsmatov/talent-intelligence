import { SectionCard } from "@/components/cards/SectionCard"
import { DonutChart, type DonutDatum } from "@/components/charts/DonutChart"

export interface ReadinessCardProps {
  data: DonutDatum[]
}

export function ReadinessCard({ data }: ReadinessCardProps) {
  return (
    <SectionCard title="Readiness" info="One class per student" fill>
      <DonutChart data={data} label="Readiness" height="md" />
    </SectionCard>
  )
}
