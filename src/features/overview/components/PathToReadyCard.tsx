import { SectionCard } from "@/components/cards/SectionCard"
import { BulletList } from "@/components/data-display/BulletList"
import { FunnelSteps } from "@/components/visuals/FunnelSteps"
import { levelFunnel } from "@/domain/readiness"
import type { Student } from "@/types"

export interface PathToReadyCardProps {
  students: Student[]
}

export function PathToReadyCard({ students }: PathToReadyCardProps) {
  const steps = students.length > 0 ? levelFunnel(students) : []

  return (
    <SectionCard
      title="Path to client-ready"
      info={<BulletList items={steps.map((step) => `${step.label}: ${step.note}`)} />}
      fill
    >
      <FunnelSteps steps={steps} />
    </SectionCard>
  )
}
