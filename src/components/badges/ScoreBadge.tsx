import { Badge } from "@/components/ui/badge"
import { formatNumber } from "@/lib/format"
import { scoreTone, TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"

export interface ScoreBadgeProps {
  value: number | null
  digits?: number
  title?: string
}

export function ScoreBadge({ value, digits = 0, title }: ScoreBadgeProps) {
  const tone = scoreTone(value)
  const isMissing = value == null
  const fillClass = isMissing
    ? TONE_CLASSES.neutral.soft
    : tone === "danger" || tone === "success"
      ? TONE_CLASSES[tone].soft
      : "bg-muted text-heading"

  return (
    <Badge
      variant="outline"
      title={isMissing ? (title ?? "No evidence yet") : title}
      className={cn(
        "h-5 min-w-9 justify-center rounded-md px-1.5 text-xs tabular-nums",
        fillClass,
        isMissing ? "font-medium italic" : "font-semibold",
      )}
    >
      {isMissing ? "n/a" : formatNumber(value, digits)}
    </Badge>
  )
}
