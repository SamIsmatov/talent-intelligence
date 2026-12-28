import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"

export interface TonePillProps {
  tone?: Tone
  children?: ReactNode
  dot?: boolean
  icon?: LucideIcon
  title?: string
  to?: string
  href?: string
}

const TONE_LINK_HOVER: Record<Tone, string> = {
  neutral: "[a]:hover:bg-neutral-soft [a]:hover:text-neutral-text",
  info: "[a]:hover:bg-info-soft [a]:hover:text-info-text",
  success: "[a]:hover:bg-success-soft [a]:hover:text-success-text",
  warning: "[a]:hover:bg-warning-soft [a]:hover:text-warning-text",
  danger: "[a]:hover:bg-danger-soft [a]:hover:text-danger-text",
  teal: "[a]:hover:bg-teal-soft [a]:hover:text-teal-text",
  purple: "[a]:hover:bg-purple-soft [a]:hover:text-purple-text",
}

export function TonePill({
  tone = "neutral",
  children,
  dot = false,
  icon: Icon,
  title,
  to,
  href,
}: TonePillProps) {
  const interactive = Boolean(to || href)

  if (dot) {
    const dotClassName = cn(
      "inline-flex max-w-full items-center gap-1.5 text-sm font-normal text-foreground",
      interactive &&
        "cursor-pointer hover:underline focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
    )
    const dotContent = (
      <>
        <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", TONE_CLASSES[tone].solid)} />
        {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0" />}
        {children != null && <span className="min-w-0 truncate">{children}</span>}
      </>
    )

    if (to) {
      return (
        <Link to={to} viewTransition title={title} className={dotClassName}>
          {dotContent}
        </Link>
      )
    }
    if (href) {
      return (
        <a href={href} target="_blank" rel="noopener" title={title} className={dotClassName}>
          {dotContent}
        </a>
      )
    }
    return (
      <span title={title} className={dotClassName}>
        {dotContent}
      </span>
    )
  }

  const className = cn(
    "h-5 max-w-full rounded-md text-xs font-medium",
    TONE_CLASSES[tone].soft,
    interactive &&
      cn(
        "cursor-pointer hover:underline hover:brightness-95 dark:hover:brightness-110",
        TONE_LINK_HOVER[tone],
      ),
  )

  const content = (
    <>
      {Icon && <Icon aria-hidden="true" data-icon="inline-start" className="size-3 shrink-0" />}
      {children != null && <span className="min-w-0 truncate">{children}</span>}
    </>
  )

  if (to) {
    return (
      <Badge variant="outline" title={title} className={className} render={<Link to={to} viewTransition />}>
        {content}
      </Badge>
    )
  }

  if (href) {
    return (
      <Badge
        variant="outline"
        title={title}
        className={className}
        render={<a href={href} target="_blank" rel="noopener" />}
      >
        {content}
      </Badge>
    )
  }

  return (
    <Badge variant="outline" title={title} className={className}>
      {content}
    </Badge>
  )
}
