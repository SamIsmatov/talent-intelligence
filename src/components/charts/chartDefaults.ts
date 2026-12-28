import { useReducedMotion } from "motion/react"
import { EASE } from "@/lib/motion"

export type ChartHeight = "fill" | "tall" | "sm" | "md" | "lg"

export const CHART_ANIMATION_DURATION = 600
export const CHART_TOOLTIP_DURATION = 180
export const CHART_BAR_EASING =
  `cubic-bezier(${EASE.enter[0]},${EASE.enter[1]},${EASE.enter[2]},${EASE.enter[3]})` as const
export const CHART_EASING = "ease" as const
export const CHART_TOOLTIP_EASING = "ease-out" as const

export function useChartAnimation() {
  const reduced = Boolean(useReducedMotion())
  return {
    reduced,
    bar: {
      isAnimationActive: !reduced,
      animationBegin: 0,
      animationDuration: reduced ? 0 : CHART_ANIMATION_DURATION,
      animationEasing: CHART_BAR_EASING,
    },
    polar: {
      isAnimationActive: !reduced,
      animationBegin: 0,
      animationDuration: reduced ? 0 : CHART_ANIMATION_DURATION,
      animationEasing: CHART_EASING,
    },
    tooltip: {
      isAnimationActive: !reduced,
      animationDuration: reduced ? 0 : CHART_TOOLTIP_DURATION,
      animationEasing: CHART_TOOLTIP_EASING,
    },
  } as const
}

export const CHART_HEIGHT_CLASS: Record<ChartHeight, string> = {
  fill: "h-full min-h-36",
  tall: "h-full min-h-80",
  sm: "h-44",
  md: "h-60",
  lg: "h-76",
}

export const BAR_MAX_WIDTH_VERTICAL = 160
export const BAR_MAX_HEIGHT_HORIZONTAL = 56
export const BAR_INNER_GAP = 2
export const BAR_RADIUS_VERTICAL: [number, number, number, number] = [4, 4, 0, 0]
export const BAR_RADIUS_HORIZONTAL: [number, number, number, number] = [0, 4, 4, 0]
export const BAR_RADIUS_NONE: [number, number, number, number] = [0, 0, 0, 0]

export const GRID_PROPS = {
  stroke: "var(--grid)",
} as const

export const AXIS_TICK_STYLE = {
  fill: "var(--muted-foreground)",
  fontSize: 11,
} as const

export const RADAR_ANGLE_TICK_STYLE = {
  fill: "var(--foreground)",
  fontSize: 11,
} as const

export const SHARED_AXIS_PROPS = {
  axisLine: false,
  tickLine: false,
  tickSize: 0,
  tickMargin: 6,
  tick: AXIS_TICK_STYLE,
} as const

export const VALUE_AXIS_PROPS = {
  ...SHARED_AXIS_PROPS,
  tickCount: 5,
  interval: 0,
} as const

export const VERTICAL_CHART_MARGIN = {
  top: 8,
  right: 8,
  bottom: 4,
  left: 0,
} as const

export const HORIZONTAL_CHART_MARGIN = {
  top: 4,
  right: 12,
  bottom: 4,
  left: 0,
} as const

export const RADAR_CHART_MARGIN = {
  top: 16,
  right: 32,
  bottom: 16,
  left: 32,
} as const

const CATEGORY_AXIS_MAX_WIDTH = 176
const CATEGORY_AXIS_MIN_WIDTH = 36
const CATEGORY_AXIS_PADDING = 12
const ELLIPSIS = "…"

let canvasContext: CanvasRenderingContext2D | null | undefined

function measureTextWidth(text: string): number {
  if (typeof document === "undefined") {
    return text.length * 6.5
  }
  if (canvasContext === undefined) {
    try {
      const canvas = document.createElement("canvas")
      canvasContext = canvas.getContext("2d")
    } catch {
      canvasContext = null
    }
  }
  if (canvasContext) {
    canvasContext.font = '400 11px "Onest Variable", system-ui, sans-serif'
    return canvasContext.measureText(text).width
  }
  return text.length * 6.5
}

export function computeCategoryAxisWidth(labels: readonly string[]): number {
  if (labels.length === 0) return CATEGORY_AXIS_MIN_WIDTH
  const longest = labels.reduce((max, label) => Math.max(max, measureTextWidth(label)), 0)
  return Math.min(
    CATEGORY_AXIS_MAX_WIDTH,
    Math.max(CATEGORY_AXIS_MIN_WIDTH, Math.ceil(longest) + CATEGORY_AXIS_PADDING),
  )
}

export function computeValueAxisWidth(
  values: readonly (number | null | undefined)[],
  max?: number,
  unit?: string,
): number {
  const candidates: string[] = ["0"]
  if (max != null) {
    candidates.push(formatChartValue(max, unit))
  }
  for (const val of values) {
    if (typeof val === "number" && Number.isFinite(val)) {
      candidates.push(formatChartValue(Math.round(val), unit))
    }
  }
  const longest = candidates.reduce((acc, label) => Math.max(acc, measureTextWidth(label)), 0)
  return Math.min(64, Math.max(30, Math.ceil(longest) + 10))
}

export function truncateLabel(text: string, maxWidth: number): string {
  if (measureTextWidth(text) <= maxWidth) return text
  let low = 0
  let high = text.length
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    const candidate = text.slice(0, mid).trimEnd() + ELLIPSIS
    if (measureTextWidth(candidate) <= maxWidth) {
      low = mid
    } else {
      high = mid - 1
    }
  }
  const sliced = text.slice(0, low).trimEnd()
  return sliced ? `${sliced}${ELLIPSIS}` : ELLIPSIS
}

export function formatChartValue(value: number, unit?: string): string {
  const rounded = Math.round(value * 10) / 10
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
  return unit ? `${text}${unit}` : text
}

export function shouldAllowDecimals(values: readonly (number | null | undefined)[], max?: number): boolean {
  const hasSmallFraction = values.some(
    (v) => typeof v === "number" && Number.isFinite(v) && !Number.isInteger(v) && Math.abs(v) < 10,
  )
  if (hasSmallFraction) return true
  if (max != null && !Number.isInteger(max) && Math.abs(max) < 10) return true
  return false
}
