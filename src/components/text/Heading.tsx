import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface HeadingProps {
  level?: "page" | "name" | "section" | "sub"
  children?: ReactNode
}

const LEVEL_TAGS = {
  page: "h1",
  name: "h2",
  section: "h2",
  sub: "h3",
} as const

const LEVEL_CLASSES: Record<NonNullable<HeadingProps["level"]>, string> = {
  page: "text-xl font-semibold text-heading leading-tight",
  name: "text-xl font-semibold text-heading leading-tight",
  section: "text-base font-semibold text-heading",
  sub: "text-sm font-semibold text-heading",
}

export function Heading({ level = "section", children }: HeadingProps) {
  const Tag = LEVEL_TAGS[level]

  return <Tag className={cn(LEVEL_CLASSES[level])}>{children}</Tag>
}
