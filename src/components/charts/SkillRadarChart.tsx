import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  type ActiveDotProps,
  type DotItemDotProps,
  type RadarPoint,
} from "recharts"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TONE_COLOR } from "@/lib/tones"
import { buildChartConfig } from "./chartConfig"
import {
  AXIS_TICK_STYLE,
  type ChartHeight,
  formatChartValue,
  RADAR_ANGLE_TICK_STYLE,
  RADAR_CHART_MARGIN,
  useChartAnimation,
} from "./chartDefaults"
import { ChartFrame } from "./ChartFrame"
import { getRadarSegments } from "./radarHelpers"

export interface SkillRadarDatum {
  label: string
  value: number | null
}

export interface SkillRadarChartProps {
  data: SkillRadarDatum[]
  label: string
  height?: ChartHeight
}

/** The 100 would sit on the first skill's name. */
const hideTopTick = (value: number) => (value === 100 ? "" : String(value))

const CHART_CONFIG = buildChartConfig([{ key: "value", label: "Score", tone: "info" }])

function renderRadarShape({ points = [] }: { points?: RadarPoint[] }) {
  if (points.length === 0) return <g />
  const { allKnown, segments } = getRadarSegments(points)
  if (allKnown) {
    return (
      <polygon
        points={points.map((point) => `${point.x},${point.y}`).join(" ")}
        fill={TONE_COLOR.info}
        fillOpacity={0.18}
        stroke={TONE_COLOR.info}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    )
  }
  return (
    <g>
      {segments.map((seg) => (
        <line
          key={seg.key}
          x1={seg.x1}
          y1={seg.y1}
          x2={seg.x2}
          y2={seg.y2}
          stroke={TONE_COLOR.info}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

function renderRadarDot({ index, cx, cy, value }: DotItemDotProps) {
  if (typeof value !== "number" || !Number.isFinite(value) || cx == null || cy == null) return null
  return <circle key={index} cx={cx} cy={cy} r={3} fill={TONE_COLOR.info} />
}

function renderRadarActiveDot({ cx, cy, value }: ActiveDotProps) {
  if (typeof value !== "number" || !Number.isFinite(value) || cx == null || cy == null) return null
  return <circle cx={cx} cy={cy} r={4} fill={TONE_COLOR.info} stroke="var(--card)" strokeWidth={2} />
}

export function SkillRadarChart({ data, label, height = "fill" }: SkillRadarChartProps) {
  const { polar, tooltip } = useChartAnimation()
  if (data.every((item) => item.value == null)) {
    return <EmptyState>No skill has been assessed yet.</EmptyState>
  }

  const chartData = data.map((item) => ({
    label: item.value == null ? `${item.label} (n/a)` : item.label,
    value: item.value,
  }))

  return (
    <ChartFrame config={CHART_CONFIG} height={height} label={label}>
      <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="80%" margin={RADAR_CHART_MARGIN}>
        <PolarGrid stroke="var(--grid)" />
        <PolarAngleAxis dataKey="label" tick={RADAR_ANGLE_TICK_STYLE} tickLine={false} axisLine={false} />
        <PolarRadiusAxis
          domain={[0, 100]}
          tickCount={5}
          tickFormatter={hideTopTick}
          angle={90}
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
        />
        <ChartTooltip
          filterNull={false}
          {...tooltip}
          content={
            <ChartTooltipContent
              formatter={(value, _name, item) => (
                <div className="flex flex-1 items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span
                      className="size-2.5 shrink-0 rounded-xs"
                      style={{ backgroundColor: item.color ?? TONE_COLOR.info }}
                    />
                    Score
                  </span>
                  <span className="font-medium text-foreground tabular-nums">
                    {typeof value === "number" ? formatChartValue(value) : "n/a"}
                  </span>
                </div>
              )}
            />
          }
        />
        <Radar
          dataKey="value"
          name="Score"
          stroke={TONE_COLOR.info}
          strokeWidth={2}
          fill={TONE_COLOR.info}
          fillOpacity={0.18}
          {...polar}
          shape={renderRadarShape}
          dot={renderRadarDot}
          activeDot={renderRadarActiveDot}
        />
      </RadarChart>
    </ChartFrame>
  )
}
