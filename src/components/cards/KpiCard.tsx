import type { ReactNode } from "react"
import { InfoTip } from "@/components/data-display/InfoTip"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { Text } from "@/components/text/Text"
import { Card, CardContent } from "@/components/ui/card"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"

export interface KpiCardProps {
  label: ReactNode
  value: ReactNode
  total?: number
  note?: ReactNode
  /** explains the number, behind an info icon */
  info?: ReactNode
  tone?: Tone
}

export function KpiCard({ label, value, total, note, info, tone }: KpiCardProps) {
  const renderedValue =
    typeof value === "number" ? (
      <AnimatedNumber value={value} digits={Number.isInteger(value) ? 0 : 1} />
    ) : (
      value
    )

  return (
    <Card className="h-full min-w-0 gap-1 rounded-xl bg-card py-4 shadow-none ring-0">
      <CardContent className="flex flex-col gap-1 px-4">
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          {tone && (
            <span
              aria-hidden="true"
              className={cn("size-2 shrink-0 rounded-full", TONE_CLASSES[tone].solid)}
            />
          )}
          <span className="min-w-0">{label}</span>
          {info != null && (
            <InfoTip label={`About ${typeof label === "string" ? label : "this number"}`}>{info}</InfoTip>
          )}
        </div>
        <div className="text-2xl font-semibold text-heading tabular-nums">
          {renderedValue}
          {total != null && <span className="text-sm font-medium text-muted-foreground"> / {total}</span>}
        </div>
        {note != null && (
          <Text variant="caption" as="div">
            {note}
          </Text>
        )}
      </CardContent>
    </Card>
  )
}
