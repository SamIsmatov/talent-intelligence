import { KpiCard } from "@/components/cards/KpiCard"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import type { TrustKpiItem } from "../lib/trust"

export interface TrustKpiGridProps {
  items: TrustKpiItem[]
}

export function TrustKpiGrid({ items }: TrustKpiGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => (
        <KpiCard
          key={item.key}
          label={item.label}
          value={typeof item.value === "number" ? <AnimatedNumber value={item.value} /> : item.value}
          total={item.total}
          info={item.note}
          tone={item.tone}
        />
      ))}
    </div>
  )
}
