import type { ComponentProps } from "react"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import { CHART_HEIGHT_CLASS, type ChartHeight } from "./chartDefaults"

type FrameHeight = ChartHeight | "slot"

export interface ChartFrameProps {
  config: ChartConfig
  height?: FrameHeight
  label: string
  dimBarsOnHover?: boolean
  children: ComponentProps<typeof ChartContainer>["children"]
}

const FRAME_HEIGHT_CLASS: Record<FrameHeight, string> = {
  ...CHART_HEIGHT_CLASS,
  slot: "h-full min-h-20 @3xs:min-h-36",
}

const BAR_HOVER_CLASS =
  "[&_.recharts-bar-rectangle]:transition-opacity [&_.recharts-bar-rectangle]:duration-150 motion-reduce:[&_.recharts-bar-rectangle]:transition-none [&:has(.recharts-bar-rectangle:hover)_.recharts-bar-rectangle:not(:hover)]:opacity-45"

export function ChartFrame({
  config,
  height = "fill",
  label,
  dimBarsOnHover = false,
  children,
}: ChartFrameProps) {
  return (
    <ChartContainer
      config={config}
      role="figure"
      aria-label={label}
      className={cn("aspect-auto w-full", FRAME_HEIGHT_CLASS[height], dimBarsOnHover && BAR_HOVER_CLASS)}
    >
      {children}
    </ChartContainer>
  )
}
