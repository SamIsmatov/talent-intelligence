import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, type BarShapeProps } from "recharts"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TONE_COLOR } from "@/lib/tones"
import type { Tone } from "@/types"
import { BarCategoryAxis } from "./BarCategoryAxis"
import { computeBarSizing, getBarLayout } from "./barHelpers"
import { BarValueAxis } from "./BarValueAxis"
import { buildChartConfig } from "./chartConfig"
import {
  type ChartHeight,
  GRID_PROPS,
  HORIZONTAL_CHART_MARGIN,
  useChartAnimation,
  VERTICAL_CHART_MARGIN,
} from "./chartDefaults"
import { ChartFrame } from "./ChartFrame"
import { PlotSizeReporter } from "./PlotSizeReporter"
import { StackedBarShape } from "./StackedBarShape"

export interface SeriesBarDatum {
  label: string
  values: Record<string, number | null>
}

export interface SeriesBarDefinition {
  key: string
  label: string
  tone: Tone
}

export interface SeriesBarChartProps {
  data: SeriesBarDatum[]
  series: SeriesBarDefinition[]
  label: string
  stacked?: boolean
  layout?: "vertical" | "horizontal"
  max?: number
  hideCategories?: boolean
  height?: ChartHeight
}

export function SeriesBarChart({
  data,
  series,
  label,
  stacked = false,
  layout = "vertical",
  max,
  hideCategories = false,
  height = "fill",
}: SeriesBarChartProps) {
  const [plotSize, setPlotSize] = useState<number | null>(null)
  const { bar, tooltip } = useChartAnimation()
  const { isHorizontal, barRadius, allowDecimals, domain, categoryWidth, valueAxisWidth, hasData } =
    getBarLayout({
      labels: data.map((item) => item.label),
      values: data.flatMap((row) => series.map((item) => row.values[item.key] ?? null)),
      layout,
      max,
      hideCategories,
    })

  const stackedShapes = useMemo(() => {
    if (!stacked) return null
    return Object.fromEntries(
      series.map((item) => [
        item.key,
        (barProps: BarShapeProps) => (
          <StackedBarShape {...barProps} seriesKey={item.key} series={series} isHorizontal={isHorizontal} />
        ),
      ]),
    )
  }, [stacked, series, isHorizontal])

  if (!hasData) {
    return <EmptyState>No data in this view.</EmptyState>
  }

  const config = buildChartConfig(series)
  const margin = isHorizontal ? HORIZONTAL_CHART_MARGIN : VERTICAL_CHART_MARGIN
  const sizing = computeBarSizing({
    plotSize,
    categoryCount: data.length,
    barsPerGroup: stacked ? 1 : series.length,
    isHorizontal,
  })
  const chartData = data.map((row) => ({ ...row.values, __label: row.label }))

  return (
    <ChartFrame config={config} height={height} label={label} dimBarsOnHover>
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
        />
        <BarCategoryAxis
          isHorizontal={isHorizontal}
          dataKey="__label"
          width={categoryWidth}
          hide={hideCategories}
        />
        <ChartTooltip {...tooltip} content={<ChartTooltipContent />} />
        {series.length >= 2 ? (
          <ChartLegend itemSorter={null} content={<ChartLegendContent className="flex-wrap gap-y-1" />} />
        ) : null}
        {series.map((item) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            fill={TONE_COLOR[item.tone]}
            stackId={stacked ? "stack" : undefined}
            radius={stacked ? undefined : barRadius}
            shape={stackedShapes ? stackedShapes[item.key] : undefined}
            {...bar}
          />
        ))}
      </BarChart>
    </ChartFrame>
  )
}
