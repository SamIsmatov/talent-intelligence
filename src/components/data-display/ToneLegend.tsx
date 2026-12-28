import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"

export interface ToneLegendItem {
  label: string
  tone: Tone
}

export interface ToneLegendProps {
  items: ToneLegendItem[]
}

export function ToneLegend({ items }: ToneLegendProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn("size-2 shrink-0 rounded-xs", TONE_CLASSES[item.tone].solid)}
          />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  )
}
