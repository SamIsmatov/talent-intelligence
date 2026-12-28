import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"

export interface StatusDotProps {
  tone: Tone
  /** what the colour means; shown on hover and read by screen readers */
  label?: string
}

export function StatusDot({ tone, label }: StatusDotProps) {
  const dot = (
    <span aria-hidden="true" className={cn("block size-2 rounded-full", TONE_CLASSES[tone].solid)} />
  )
  if (!label) return dot

  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        className="grid size-4 shrink-0 cursor-help place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {dot}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
