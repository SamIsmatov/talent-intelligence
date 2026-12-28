import { motion } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface ToggleChipProps {
  label: string
  count?: number
  selected: boolean
  onToggle: () => void
}

export function ToggleChip({ label, count, selected, onToggle }: ToggleChipProps) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      whileTap={{ scale: 0.98 }}
      transition={SPRING.snappy}
      className="relative inline-flex cursor-pointer items-center overflow-hidden rounded-lg bg-field px-2.5 py-1 text-sm font-medium transition-colors hover:bg-field-hover focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={selected ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
        transition={SPRING.snappy}
        className="pointer-events-none absolute inset-0 rounded-lg bg-primary"
      />
      <span
        className={cn(
          "relative z-10 inline-flex items-center gap-1.5 transition-colors",
          selected ? "text-primary-foreground" : "text-foreground",
        )}
      >
        <span>{label}</span>
        {count !== undefined && (
          <span
            className={cn(
              "text-xs tabular-nums",
              selected ? "text-primary-foreground/80" : "text-muted-foreground",
            )}
          >
            {count}
          </span>
        )}
      </span>
    </motion.button>
  )
}
