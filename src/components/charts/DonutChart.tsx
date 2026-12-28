import { Pie, PieChart } from "recharts"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TONE_CLASSES, TONE_COLOR } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"
import { buildChartConfig } from "./chartConfig"
import { CHART_HEIGHT_CLASS, type ChartHeight, useChartAnimation } from "./chartDefaults"
import { ChartFrame } from "./ChartFrame"

export interface DonutDatum {
  label: string
  value: number
  tone: Tone
}

export interface DonutChartProps {
  data: DonutDatum[]
  label: string
  height?: ChartHeight
}

const PIE_MARGIN = { top: 4, right: 4, bottom: 4, left: 4 }

export function DonutChart({ data, label, height = "fill" }: DonutChartProps) {
  const { polar, tooltip } = useChartAnimation()
  const total = data.reduce((sum, item) => sum + item.value, 0)
  if (total === 0) return <EmptyState>No data in this view.</EmptyState>

  const nonZeroCount = data.filter((item) => item.value > 0).length
  const indexed = data.map((item, index) => ({
    key: `slice${index}`,
    label: item.label,
    value: item.value,
    tone: item.tone,
    fill: TONE_COLOR[item.tone],
  }))
  const config = buildChartConfig(indexed)

  return (
    <div className={cn("@container w-full min-w-0", CHART_HEIGHT_CLASS[height])}>
      <div className="flex h-full flex-col gap-2 @3xs:flex-row @3xs:items-center @3xs:gap-3">
        <div className="min-h-0 min-w-0 flex-1 @3xs:h-full">
          <ChartFrame config={config} height="slot" label={label}>
            <PieChart margin={PIE_MARGIN}>
              <ChartTooltip {...tooltip} content={<ChartTooltipContent hideLabel />} />
              {total > 0 ? (
                <Pie
                  data={indexed}
                  dataKey="value"
                  nameKey="key"
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="94%"
                  startAngle={90}
                  endAngle={-270}
                  stroke={nonZeroCount > 1 ? "var(--card)" : "none"}
                  strokeWidth={nonZeroCount > 1 ? 2 : 0}
                  {...polar}
                />
              ) : null}
              <text x="50%" y="50%" textAnchor="middle" className="pointer-events-none">
                <tspan
                  x="50%"
                  dy="-0.15em"
                  className="fill-heading text-lg font-semibold tabular-nums @3xs:text-xl"
                >
                  {total}
                </tspan>
                <tspan x="50%" dy="1.25em" className="fill-muted-foreground text-xs">
                  total
                </tspan>
              </text>
            </PieChart>
          </ChartFrame>
        </div>
        <ul className="flex shrink-0 flex-col gap-1 @3xs:min-w-36 @3xs:gap-1.5">
          {data.map((item, index) => (
            <li key={`${item.label}-${index}`} className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-1.5 text-foreground">
                <span
                  className={cn("size-2 shrink-0 rounded-full", TONE_CLASSES[item.tone].solid)}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-semibold text-heading tabular-nums">{item.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
