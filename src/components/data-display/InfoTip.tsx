import type { ReactNode } from "react"
import { Info } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export interface InfoTipProps {
  /** what is explained, for screen readers: "About Readiness" */
  label: string
  children: ReactNode
}

/** Small info icon. The explanation opens on hover, focus-press or tap, so the page itself stays short. */
export function InfoTip({ label, children }: InfoTipProps) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={120}
        aria-label={label}
        className="inline-grid size-5 shrink-0 cursor-help place-items-center rounded-md text-muted-foreground/70 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-popup-open:text-foreground"
      >
        <Info aria-hidden="true" className="size-3.5" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        initialFocus={false}
        className="w-auto max-w-80 gap-2 px-3 py-2.5 text-sm font-normal text-muted-foreground"
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}
