import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, type BarShapeProps } from "recharts"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ChartTooltip } from "@/components/ui/chart"
import { TONE_COLOR } from "@/lib/tones"
import type { Tone } from "@/types"
import { BarCategoryAxis } from "./BarCategoryAxis"
import { CategoryBarMetaContext, computeBarSizing, getBarLayout, getCategoryBarMargin } from "./barHelpers"
import { BarTooltip } from "./BarTooltip"
import { BarValueAxis } from "./BarValueAxis"
import { CategoryBarShape } from "./CategoryBarShape"
import { buildChartConfig } from "./chartConfig"
import { type ChartHeight, GRID_PROPS, useChartAnimation } from "./chartDefaults"
import { ChartFrame } from "./ChartFrame"
import { PlotSizeReporter } from "./PlotSizeReporter"

export interface CategoryBarDatum {
  label: string
  value: number | null
  tone: Tone
  tooltip?: string
}

export interface CategoryBarChartProps {
  data: CategoryBarDatum[]
  label: string
  layout?: "vertical" | "horizontal"
  max?: number
  unit?: string
  height?: ChartHeight
}

const CHART_CONFIG = buildChartConfig([{ key: "value", label: "Value", tone: "info" }])

function renderCategoryBarShape(barProps: BarShapeProps) {
  return <CategoryBarShape {...barProps} />
}

export function CategoryBarChart({
  data,
  label,
  layout = "vertical",
  max,
  unit,
  height = "fill",
}: CategoryBarChartProps) {
  const [plotSize, setPlotSize] = useState<number | null>(null)
  const { reduced, bar, tooltip } = useChartAnimation()
  const { isHorizontal, barRadius, allowDecimals, domain, categoryWidth, valueAxisWidth, hasData } =
    getBarLayout({
      labels: data.map((item) => item.label),
      values: data.map((item) => item.value),
      layout,
      max,
      unit,
    })

  const meta = useMemo(
    () => ({ barRadius, isHorizontal, unit, reduced }),
    [barRadius, isHorizontal, unit, reduced],
  )

  if (!hasData) {
    return <EmptyState>No data in this view.</EmptyState>
  }

  const margin = getCategoryBarMargin(isHorizontal, unit)
  const sizing = computeBarSizing({
    plotSize,
    categoryCount: data.length,
    barsPerGroup: 1,
    isHorizontal,
  })
  const chartData = data.map((item) => ({
    ...item,
    fill: TONE_COLOR[item.tone],
  }))

  return (
    <CategoryBarMetaContext value={meta}>
      <ChartFrame config={CHART_CONFIG} height={height} label={label} dimBarsOnHover>
        <BarChart
          data={chartData}
          layout={isHorizontal ? "vertical" : "horizontal"}
          margin={margin}
          barSize={sizing.barSize}
          barCategoryGap={sizing.barCategoryGap}
          barGap={sizing.barGap}
          maxBarSize={sizing.maxBarSize}
        >
          <PlotSizeReporter isHorizontal={isHorizontal} onSize={setPlotSize} />
          <CartesianGrid {...GRID_PROPS} horizontal={!isHorizontal} vertical={isHorizontal} />
          <BarValueAxis
            isHorizontal={isHorizontal}
            domain={domain}
            allowDecimals={allowDecimals}
            width={valueAxisWidth}
            unit={unit}
          />
          <BarCategoryAxis isHorizontal={isHorizontal} dataKey="label" width={categoryWidth} />
          <ChartTooltip filterNull={false} {...tooltip} content={<BarTooltip unit={unit} />} />
          <Bar dataKey="value" {...bar} shape={renderCategoryBarShape} />
        </BarChart>
      </ChartFrame>
    </CategoryBarMetaContext>
  )
}
