import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { animate, useMotionValue, useReducedMotionConfig, useTransform } from "motion/react"
import { EASE } from "@/lib/motion"

const LEAD = { duration: 0.2, ease: EASE.move } as const
const TRAIL = { duration: 0.3, ease: EASE.move } as const

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

interface EdgeRect {
  top: number
  right: number
  bottom: number
  left: number
}

function measureEdgeRect(container: HTMLElement, item: HTMLElement, scrolls: boolean): EdgeRect {
  const fullWidth = scrolls ? container.scrollWidth : container.clientWidth
  const fullHeight = scrolls ? container.scrollHeight : container.clientHeight
  const top = item.offsetTop
  const left = item.offsetLeft
  return {
    top,
    left,
    right: Math.max(0, fullWidth - left - item.offsetWidth),
    bottom: Math.max(0, fullHeight - top - item.offsetHeight),
  }
}

export function useEdgeHighlight(
  containerRef: RefObject<HTMLElement | null>,
  itemRefs: RefObject<(HTMLElement | null)[]>,
  activeIndex: number,
  optionsCount: number,
  scrolls = false,
) {
  const reduced = Boolean(useReducedMotionConfig())
  const [ready, setReady] = useState(false)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const prevRef = useRef<{ index: number; rect: EdgeRect } | null>(null)

  const topMV = useMotionValue(0)
  const rightMV = useMotionValue(0)
  const bottomMV = useMotionValue(0)
  const leftMV = useMotionValue(0)

  const clipPath = useTransform(
    [topMV, rightMV, bottomMV, leftMV],
    ([t, r, b, l]: number[]) => `inset(${t}px ${r}px ${b}px ${l}px round var(--radius-md))`,
  )

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current
    const node = activeIndex >= 0 ? itemRefs.current[activeIndex] : null
    if (!container || !node) return

    const syncSize = () => {
      if (scrolls) {
        setSize((prev) =>
          prev.width === container.scrollWidth && prev.height === container.scrollHeight
            ? prev
            : { width: container.scrollWidth, height: container.scrollHeight },
        )
      }
    }

    const jumpTo = (rect: EdgeRect) => {
      topMV.jump(rect.top)
      rightMV.jump(rect.right)
      bottomMV.jump(rect.bottom)
      leftMV.jump(rect.left)
    }

    syncSize()
    const next = measureEdgeRect(container, node, scrolls)
    const prev = prevRef.current

    if (node.offsetWidth > 0 && node.offsetHeight > 0) {
      setReady(true)
    }

    if (!prev || reduced || prev.index === activeIndex) {
      jumpTo(next)
      prevRef.current = { index: activeIndex, rect: next }
    } else {
      const sameRow = Math.abs(next.top - prev.rect.top) < 4
      const forward = sameRow ? next.left >= prev.rect.left : next.top >= prev.rect.top
      const verticalForward = next.top >= prev.rect.top

      const c1 = animate(leftMV, next.left, forward ? TRAIL : LEAD)
      const c2 = animate(rightMV, next.right, forward ? LEAD : TRAIL)
      const c3 = animate(topMV, next.top, sameRow ? LEAD : verticalForward ? TRAIL : LEAD)
      const c4 = animate(bottomMV, next.bottom, sameRow ? LEAD : verticalForward ? LEAD : TRAIL)
      prevRef.current = { index: activeIndex, rect: next }

      if (scrolls && typeof node.scrollIntoView === "function") {
        node.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" })
      }

      if (typeof ResizeObserver === "undefined") {
        return () => {
          c1.stop()
          c2.stop()
          c3.stop()
          c4.stop()
        }
      }

      const observer = new ResizeObserver(() => {
        syncSize()
        const resized = measureEdgeRect(container, node, scrolls)
        jumpTo(resized)
        prevRef.current = { index: activeIndex, rect: resized }
      })
      observer.observe(container)
      return () => {
        c1.stop()
        c2.stop()
        c3.stop()
        c4.stop()
        observer.disconnect()
      }
    }

    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      syncSize()
      const resized = measureEdgeRect(container, node, scrolls)
      jumpTo(resized)
      prevRef.current = { index: activeIndex, rect: resized }
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [activeIndex, optionsCount, reduced, scrolls, containerRef, itemRefs, topMV, rightMV, bottomMV, leftMV])

  return { ready, size, clipPath }
}
