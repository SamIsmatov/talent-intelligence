import type { ChartConfig } from "@/components/ui/chart"
import { TONE_COLOR } from "@/lib/tones"
import type { Tone } from "@/types"

export interface ChartSeries {
  key: string
  label: string
  tone: Tone
}

export function buildChartConfig(series: readonly ChartSeries[]): ChartConfig {
  return Object.fromEntries(series.map(({ key, label, tone }) => [key, { label, color: TONE_COLOR[tone] }]))
}
