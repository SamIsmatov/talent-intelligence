import { X } from "lucide-react"
import { motion } from "motion/react"
import { SPRING } from "@/lib/motion"

export interface FilterChipProps {
  label: string
  onRemove: () => void
}

export function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <motion.button
      type="button"
      onClick={onRemove}
      whileTap={{ scale: 0.98 }}
      transition={SPRING.snappy}
      aria-label={`Remove ${label} filter`}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-neutral-soft px-2 py-0.5 text-xs font-medium text-neutral-text transition-colors hover:bg-field-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span>{label}</span>
      <X className="size-3 shrink-0" aria-hidden="true" />
    </motion.button>
  )
}
