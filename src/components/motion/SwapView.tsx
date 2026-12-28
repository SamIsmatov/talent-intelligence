import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { RevealContext } from "./RevealContext"
import { SWAP_INSTANT_VARIANTS, SWAP_VARIANTS, type SwapDirection } from "./swapViewVariants"

export interface SwapViewProps {
  viewKey: string
  direction?: SwapDirection
  children: ReactNode
  /** fill the space, but grow with content that is taller */
  grow?: boolean
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

export function SwapView({ viewKey, direction = 0, children, grow = false }: SwapViewProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const containerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const lastHeightRef = useRef<number | null>(null)
  const initialKeyRef = useRef(viewKey)
  const prevKeyRef = useRef(viewKey)
  const [animating, setAnimating] = useState(false)
  const [hasSwapped, setHasSwapped] = useState(false)
  const heightMV = useMotionValue<number | "auto">("auto")

  useIsomorphicLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel || typeof ResizeObserver === "undefined") return

    const updateSize = () => {
      const next = panel.getBoundingClientRect().height
      if (!animating) lastHeightRef.current = next
    }
    updateSize()

    const observer = new ResizeObserver(updateSize)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [viewKey, animating])

  useIsomorphicLayoutEffect(() => {
    if (prevKeyRef.current === viewKey) return
    prevKeyRef.current = viewKey
    if (viewKey !== initialKeyRef.current) setHasSwapped(true)

    const panel = panelRef.current
    const currentMv = heightMV.get()
    const fromHeight = typeof currentMv === "number" ? currentMv : lastHeightRef.current
    const toHeight = panel?.getBoundingClientRect().height ?? null

    if (reduced || fromHeight == null || toHeight == null || Math.abs(toHeight - fromHeight) <= 0.5) {
      heightMV.set("auto")
      setAnimating(false)
      return
    }

    heightMV.jump(fromHeight)
    setAnimating(true)
    const controls = animate(heightMV, toHeight, {
      ...SPRING.smooth,
      onComplete: () => {
        lastHeightRef.current = toHeight
        heightMV.set("auto")
        setAnimating(false)
      },
    })
    return () => controls.stop()
  }, [viewKey, reduced, heightMV])

  return (
    <RevealContext value={hasSwapped}>
      <motion.div
        ref={containerRef}
        // Only while it moves: a fixed "auto" here would beat `h-full` and let the content grow out of its area.
        style={animating && !reduced ? { height: heightMV } : undefined}
        className={cn(
          "relative min-w-0",
          grow ? "grid grid-cols-1" : "h-full min-h-0",
          animating ? "overflow-hidden" : "overflow-x-clip",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={viewKey}
            ref={panelRef}
            custom={direction}
            variants={reduced ? SWAP_INSTANT_VARIANTS : SWAP_VARIANTS}
            initial="enter"
            animate="shown"
            exit="exit"
            className={grow ? "grid min-w-0 grid-cols-1" : "h-full min-h-0 min-w-0"}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </RevealContext>
  )
}
