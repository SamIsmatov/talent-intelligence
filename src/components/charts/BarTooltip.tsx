import type { ComponentProps } from "react"
import { ChartTooltipContent } from "@/components/ui/chart"
import { readTooltipText } from "./barHelpers"
import { formatChartValue } from "./chartDefaults"

export interface BarTooltipProps extends ComponentProps<typeof ChartTooltipContent> {
  unit?: string
}

export function BarTooltip({ unit, ...props }: BarTooltipProps) {
  return (
    <ChartTooltipContent
      {...props}
      formatter={(value, _name, item) => {
        const custom = readTooltipText(item.payload)
        const shown = custom ?? (typeof value === "number" ? formatChartValue(value, unit) : "n/a")
        const color = item.payload?.fill ?? item.color
        return (
          <div className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: color }} />
            <span className="font-medium text-foreground tabular-nums">{shown}</span>
          </div>
        )
      }}
    />
  )
}
