import { Fragment } from "react"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"

export interface RollingSummaryProps {
  text: string
  className?: string
}

export function RollingSummary({ text, className }: RollingSummaryProps) {
  const parts = text.split(/(\d+)/)

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">
        {parts.map((part, index) =>
          /^\d+$/.test(part) ? (
            <AnimatedNumber key={`n-${index}`} value={Number(part)} />
          ) : (
            <Fragment key={`t-${index}`}>{part}</Fragment>
          ),
        )}
      </span>
    </span>
  )
}
