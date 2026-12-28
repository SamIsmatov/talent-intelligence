import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { STAGGER, staggerDelay } from "@/lib/motion"

/**
 * Reveals staggered items on mount (or when `resetKey` changes) by advancing elapsed ms
 * through each delay, then holding at Infinity so later filter updates transition immediately.
 */
export function useTimedReveal(delaysMs: readonly number[], reduced: boolean, resetKey?: string): number {
  const [state, setState] = useState<{ key: string | undefined; elapsed: number }>(() => ({
    key: resetKey,
    elapsed: reduced ? Number.POSITIVE_INFINITY : -1,
  }))
  const delaysRef = useRef(delaysMs)

  useLayoutEffect(() => {
    delaysRef.current = delaysMs
  })

  const hasItems = delaysMs.length > 0

  useEffect(() => {
    if (reduced || !hasItems) {
      return
    }

    // Timers only: they fire in order even in a background tab, where animation frames wait.
    const steps = [...new Set([0, ...delaysRef.current])].sort((first, second) => first - second)
    const timers = steps.map((delay, index) =>
      window.setTimeout(() => {
        const isLast = index === steps.length - 1
        setState({ key: resetKey, elapsed: isLast ? Number.POSITIVE_INFINITY : delay })
      }, delay),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [reduced, resetKey, hasItems])

  if (reduced) return Number.POSITIVE_INFINITY
  return state.key === resetKey ? state.elapsed : -1
}

export function buildRowDelaysMs(count: number): number[] {
  return Array.from({ length: count }, (_, index) => Math.round(staggerDelay(index, count) * 1000))
}

export function computeSprintGridStepMs(rowCount: number, sprintCount: number): number {
  const maxDistance = Math.max(1, rowCount + sprintCount - 2)
  return Math.min(STAGGER * 1000, 400 / maxDistance)
}
