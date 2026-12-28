import { useState, type KeyboardEvent, type ReactNode } from "react"
import { motion, useReducedMotionConfig } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface PressableProps {
  children: ReactNode
  className?: string
}

export function Pressable({ children, className }: PressableProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const [keyPressed, setKeyPressed] = useState(false)

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (reduced || event.repeat) return
    if (event.key !== "Enter" && event.key !== " ") return
    const target = event.target
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
    setKeyPressed(true)
  }

  function handleKeyUp(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
      setKeyPressed(false)
    }
  }

  return (
    <motion.div
      whileTap={reduced ? undefined : { scale: 0.98 }}
      animate={reduced ? undefined : { scale: keyPressed ? 0.98 : 1 }}
      transition={reduced ? { duration: 0 } : SPRING.snappy}
      onKeyDownCapture={handleKeyDown}
      onKeyUpCapture={handleKeyUp}
      onBlurCapture={() => setKeyPressed(false)}
      className={cn("origin-center", className)}
    >
      {children}
    </motion.div>
  )
}
