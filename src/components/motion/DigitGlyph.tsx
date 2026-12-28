import { motion, useTransform, type MotionValue } from "motion/react"

export interface DigitGlyphProps {
  position: MotionValue<number>
  digit: number
}

export function DigitGlyph({ position, digit }: DigitGlyphProps) {
  const offset = useTransform(position, (current) => ((((digit - current) % 10) + 15) % 10) - 5)
  const y = useTransform(offset, (current) => `${current}em`)
  const opacity = useTransform(offset, (current) => {
    const distance = Math.abs(current)
    return distance >= 1 ? 0 : 1 - distance * distance
  })

  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 text-center"
      style={{ top: "0.16em", bottom: "0.16em", y, opacity }}
    >
      {digit}
    </motion.span>
  )
}
