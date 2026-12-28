import { motion, type MotionValue } from "motion/react"

export interface ScoreHistogramBarsProps {
  counts: readonly number[]
  tallest: number
  clipPath: MotionValue<string>
}

export function ScoreHistogramBars({ counts, tallest, clipPath }: ScoreHistogramBarsProps) {
  return (
    <div className="relative mx-2 h-14" aria-hidden="true">
      <div className="absolute inset-0 flex items-end gap-1">
        {counts.map((count, index) => (
          <span
            key={index}
            className="min-w-0 flex-1 rounded-t-xs bg-field-strong"
            style={{ height: `${count ? Math.max(8, (count / tallest) * 100) : 0}%` }}
          />
        ))}
      </div>
      <motion.div className="absolute inset-0 flex items-end gap-1" style={{ clipPath }}>
        {counts.map((count, index) => (
          <span
            key={index}
            className="min-w-0 flex-1 rounded-t-xs bg-primary"
            style={{ height: `${count ? Math.max(8, (count / tallest) * 100) : 0}%` }}
          />
        ))}
      </motion.div>
    </div>
  )
}
