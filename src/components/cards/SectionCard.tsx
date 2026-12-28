import { useEffect, useRef, type ReactNode } from "react"
import { InfoTip } from "@/components/data-display/InfoTip"
import { SurfaceContext } from "@/components/data-display/surface"
import { Reveal } from "@/components/motion/Reveal"
import { Heading } from "@/components/text/Heading"
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface SectionCardProps {
  title?: ReactNode
  /** facts about the content, always visible. Explanations go into `info`. */
  description?: ReactNode
  /** explains the card, behind an info icon next to the title */
  info?: ReactNode
  action?: ReactNode
  children?: ReactNode
  scroll?: boolean
  resetKey?: string
  fill?: boolean
  variant?: "default" | "demo"
}

export function SectionCard({
  title,
  description,
  info,
  action,
  children,
  scroll = false,
  resetKey,
  fill = false,
  variant = "default",
}: SectionCardProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const hasHeader = title != null || description != null || action != null

  useEffect(() => {
    contentRef.current?.scrollTo(0, 0)
  }, [resetKey])

  return (
    <Reveal className={cn("h-full min-w-0", scroll && "fit:min-h-0")}>
      <Card
        className={cn(
          "h-full min-w-0 gap-3 rounded-xl bg-card py-5 shadow-none ring-0",
          scroll && "fit:min-h-0",
          variant === "demo" && "bg-demo-surface",
        )}
      >
        {hasHeader && (
          <CardHeader className="px-5">
            {title != null && (
              <div className="flex min-w-0 items-center gap-1">
                <Heading level="section">{title}</Heading>
                {info != null && <InfoTip label="About this card">{info}</InfoTip>}
              </div>
            )}
            {description != null && (
              <CardDescription className="text-xs text-muted-foreground">{description}</CardDescription>
            )}
            {action != null && <CardAction>{action}</CardAction>}
          </CardHeader>
        )}
        <CardContent
          ref={contentRef}
          className={cn(
            "min-w-0 flex-1 px-5",
            (scroll || fill) && "min-h-0",
            (!scroll || fill) && "flex flex-col [&>*]:min-w-0",
            scroll &&
              "-my-1 overflow-auto py-1 [&_[data-slot=heatmap-container]]:overflow-visible [&_[data-slot=table-container]]:overflow-visible",
          )}
        >
          <SurfaceContext value={variant === "demo" ? "demo" : "card"}>{children}</SurfaceContext>
        </CardContent>
      </Card>
    </Reveal>
  )
}
