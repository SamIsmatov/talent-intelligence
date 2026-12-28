import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { TONE_CLASSES } from "@/lib/tones"
import type { Tone } from "@/types"

export interface TextProps {
  variant?: "body" | "strong" | "muted" | "caption" | "value"
  tone?: Tone
  as?: "p" | "span" | "div"
  title?: string
  truncate?: boolean
  children?: ReactNode
}

const VARIANT_CLASSES: Record<NonNullable<TextProps["variant"]>, string> = {
  body: "text-base font-normal text-foreground",
  strong: "text-base font-semibold text-foreground",
  muted: "text-sm font-normal text-muted-foreground",
  caption: "text-xs font-normal text-muted-foreground",
  value: "text-base font-semibold text-heading tabular-nums",
}

export function Text({ variant = "body", tone, as = "p", title, truncate = false, children }: TextProps) {
  const Tag = as

  return (
    <Tag
      title={title}
      className={cn(VARIANT_CLASSES[variant], tone && TONE_CLASSES[tone].text, truncate && "truncate")}
    >
      {children}
    </Tag>
  )
}
