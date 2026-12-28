import { TonePill } from "@/components/badges/TonePill"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import type { Tone } from "@/types"

export interface GapListProps {
  items: string[]
  tone: Tone
}

export function GapList({ items, tone }: GapListProps) {
  if (items.length === 0) {
    return <NotAvailable>–</NotAvailable>
  }

  return (
    <div className="flex flex-col items-start gap-1">
      {items.map((item, index) => (
        <TonePill key={`${index}-${item}`} tone={tone} dot>
          {item}
        </TonePill>
      ))}
    </div>
  )
}
