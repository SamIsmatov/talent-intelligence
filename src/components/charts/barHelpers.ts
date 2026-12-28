import { createContext, useContext } from "react"
import type { InverseScaleFunction, ScaleFunction } from "recharts"
import type { Tone } from "@/types"
import {
  BAR_INNER_GAP,
  BAR_MAX_HEIGHT_HORIZONTAL,
  BAR_MAX_WIDTH_VERTICAL,
  BAR_RADIUS_HORIZONTAL,
  BAR_RADIUS_NONE,
  BAR_RADIUS_VERTICAL,
  computeCategoryAxisWidth,
  computeValueAxisWidth,
  formatChartValue,
  HORIZONTAL_CHART_MARGIN,
  shouldAllowDecimals,
  VERTICAL_CHART_MARGIN,
} from "./chartDefaults"

export interface CategoryBarMeta {
  barRadius: [number, number, number, number]
  isHorizontal: boolean
  unit?: string
  reduced: boolean
}

export const CategoryBarMetaContext = createContext<CategoryBarMeta>({
  barRadius: BAR_RADIUS_VERTICAL,
  isHorizontal: false,
  reduced: false,
})

export function useCategoryBarMeta() {
  return useContext(CategoryBarMetaContext)
}

export function readCategoryValue(payload: unknown): number | null {
  return readSeriesValue(payload, "value")
}

export interface AnimatedBarValueInput {
  targetValue: number
  isHorizontal: boolean
  x: number
  y: number
  width: number
  reduced: boolean
  unit?: string
  xScale?: ScaleFunction
  yScale?: ScaleFunction
  xInverse?: InverseScaleFunction
  yInverse?: InverseScaleFunction
}

export function formatAnimatedBarValue({
  targetValue,
  isHorizontal,
  x,
  y,
  width,
  reduced,
  unit,
  xScale,
  yScale,
  xInverse,
  yInverse,
}: AnimatedBarValueInput): string {
  if (reduced) return formatChartValue(targetValue, unit)
  const scale = isHorizontal ? xScale : yScale
  const inverse = isHorizontal ? xInverse : yInverse
  const tipPx = isHorizontal ? x + Math.max(0, width) : y
  const targetPx = scale?.(targetValue)
  if (targetPx == null || inverse == null || !Number.isFinite(tipPx) || Math.abs(tipPx - targetPx) < 0.75) {
    return formatChartValue(targetValue, unit)
  }
  const raw = inverse(tipPx)
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return formatChartValue(targetValue, unit)
  }
  const clamped = targetValue >= 0 ? Math.max(0, raw) : raw
  const shown = Number.isInteger(targetValue) ? Math.round(clamped) : clamped
  return formatChartValue(shown, unit)
}

export interface SeriesItem {
  key: string
  label: string
  tone: Tone
}

export interface BarLayoutInput {
  labels: readonly string[]
  values: readonly (number | null | undefined)[]
  layout: "vertical" | "horizontal"
  max?: number
  unit?: string
  hideCategories?: boolean
}

export function getBarLayout({ labels, values, layout, max, unit, hideCategories = false }: BarLayoutInput) {
  const isHorizontal = layout === "horizontal"
  return {
    isHorizontal,
    barRadius: isHorizontal ? BAR_RADIUS_HORIZONTAL : BAR_RADIUS_VERTICAL,
    allowDecimals: shouldAllowDecimals(values, max),
    domain: [0, max ?? "auto"] as [number, number | "auto"],
    categoryWidth: isHorizontal && !hideCategories ? computeCategoryAxisWidth(labels) : 0,
    valueAxisWidth: computeValueAxisWidth(values, max, unit),
    hasData: values.some((value) => value != null),
  }
}

export function isValidBarRect(x: number, y: number, width: number, height: number): boolean {
  return width > 0 && height > 0 && Number.isFinite(x) && Number.isFinite(y)
}

export function readTooltipText(payload: unknown): string | undefined {
  if (typeof payload !== "object" || payload === null) return undefined
  if (!("tooltip" in payload)) return undefined
  return typeof payload.tooltip === "string" ? payload.tooltip : undefined
}

function readSeriesValue(payload: unknown, key: string): number | null {
  if (typeof payload !== "object" || payload === null) return null
  const descriptor = Object.getOwnPropertyDescriptor(payload, key)
  const value = descriptor?.value
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

export function getStackedSegmentLayout(
  payload: unknown,
  seriesKey: string,
  series: readonly SeriesItem[],
  isHorizontal: boolean,
) {
  const activeKeys = series
    .map((item) => item.key)
    .filter((key) => {
      const value = readSeriesValue(payload, key)
      return value !== null && value > 0
    })
  const isFirst = activeKeys[0] === seriesKey
  const isLast = activeKeys[activeKeys.length - 1] === seriesKey
  const outerRadius = isHorizontal ? BAR_RADIUS_HORIZONTAL : BAR_RADIUS_VERTICAL
  return {
    isFirst,
    radius: isLast ? outerRadius : BAR_RADIUS_NONE,
  }
}

export function getCategoryBarMargin(isHorizontal: boolean, unit?: string) {
  return isHorizontal
    ? { ...HORIZONTAL_CHART_MARGIN, right: unit ? 48 : 40 }
    : { ...VERTICAL_CHART_MARGIN, top: 20 }
}

export interface BarSizingInput {
  plotSize: number | null
  categoryCount: number
  barsPerGroup: number
  isHorizontal: boolean
}

export interface BarSizing {
  barSize: number | undefined
  barCategoryGap: number | string
  barGap: number
  maxBarSize: number
}

/**
 * Computes bar thickness and category spacing from the measured plot span so bars fill
 * the card, neighbouring groups keep a 10-20px gap (shrinking to >= 4px when dense),
 * and bars inside a group stay 2px apart.
 */
export function computeBarSizing({
  plotSize,
  categoryCount,
  barsPerGroup,
  isHorizontal,
}: BarSizingInput): BarSizing {
  const maxBarSize = isHorizontal ? BAR_MAX_HEIGHT_HORIZONTAL : BAR_MAX_WIDTH_VERTICAL
  const count = Math.max(1, categoryCount)
  const groups = Math.max(1, barsPerGroup)
  const innerGap = groups > 1 ? BAR_INNER_GAP : 0

  if (plotSize == null || plotSize <= 0) {
    const halfGapPct = count <= 4 ? 12 : count <= 8 ? 10 : 8
    return {
      barSize: undefined,
      barCategoryGap: `${halfGapPct}%`,
      barGap: BAR_INNER_GAP,
      maxBarSize,
    }
  }

  const bandSize = plotSize / count
  let gap: number
  if (bandSize >= 46) {
    gap = Math.min(18, Math.max(10, Math.round(bandSize * 0.22)))
  } else if (bandSize >= 14) {
    gap = Math.round(4 + ((bandSize - 14) / (46 - 14)) * 6)
  } else {
    gap = 4
  }

  const minBarsTotal = groups * 2 + innerGap
  if (bandSize - gap < minBarsTotal) {
    gap = Math.max(2, Math.floor(bandSize - minBarsTotal))
  }

  const available = Math.max(1, bandSize - gap - innerGap)
  const rawBarSize = Math.floor(available / groups)
  const barSize = Math.min(maxBarSize, Math.max(1, rawBarSize))

  const totalBarsWidth = barSize * groups + innerGap
  const actualGap = Math.max(0, bandSize - totalBarsWidth)
  const barCategoryGap = Math.max(0, Math.floor(actualGap / 2))

  return {
    barSize,
    barCategoryGap,
    barGap: BAR_INNER_GAP,
    maxBarSize,
  }
}
