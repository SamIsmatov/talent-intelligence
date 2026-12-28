import { SectionCard } from "@/components/cards/SectionCard"
import { ProgressRow } from "@/components/data-display/ProgressRow"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import type { CoverageRow } from "@/features/talent/lib/talentData"

export interface EvidenceCoverageCardProps {
  rows: CoverageRow[]
}

export function EvidenceCoverageCard({ rows }: EvidenceCoverageCardProps) {
  return (
    <SectionCard title="Evidence coverage">
      <div className="flex flex-col gap-2">
        {rows.map((row) => (
          <ProgressRow
            key={row.label}
            label={row.label}
            value={row.value}
            display={
              <>
                <AnimatedNumber value={row.count} /> / {row.total}
              </>
            }
          />
        ))}
      </div>
    </SectionCard>
  )
}
