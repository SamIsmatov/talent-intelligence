import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export interface IconLinkProps {
  icon: LucideIcon
  /** shown on hover */
  label: string
  /** null: nowhere to go, the button is disabled */
  to: string | null
  viewTransition?: boolean
}

export function IconLink({ icon: Icon, label, to, viewTransition }: IconLinkProps) {
  if (!to) {
    return (
      <Button variant="ghost" size="icon" disabled aria-label={label}>
        <Icon aria-hidden="true" />
      </Button>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            aria-label={label}
            render={<Link to={to} viewTransition={viewTransition} />}
          />
        }
      >
        <Icon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
