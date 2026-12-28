import { useLayoutEffect, type RefObject } from "react"
import { useLocation, useNavigationType } from "react-router-dom"

interface ScrollPosition {
  page: number
  body: number
}

const positions = new Map<string, ScrollPosition>()
let previousPath = ""
let handledKey = ""

/** New pages start at the top. Coming back (browser back, or from a detail page) returns to the old place. */
export function useScrollMemory(bodyRef: RefObject<HTMLElement | null>): void {
  const { pathname, key } = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    const body = bodyRef.current
    // Once per navigation: React may run this effect again for the same one.
    if (handledKey !== key) {
      const isReturn = navigationType === "POP" || previousPath.startsWith(`${pathname}/`)
      const position = (isReturn ? positions.get(pathname) : undefined) ?? { page: 0, body: 0 }
      handledKey = key
      previousPath = pathname
      window.scrollTo(0, position.page)
      body?.scrollTo(0, position.body)
    }

    const remember = () => positions.set(pathname, { page: window.scrollY, body: body?.scrollTop ?? 0 })
    window.addEventListener("scroll", remember, { passive: true })
    body?.addEventListener("scroll", remember, { passive: true })
    return () => {
      window.removeEventListener("scroll", remember)
      body?.removeEventListener("scroll", remember)
    }
  }, [pathname, key, navigationType, bodyRef])
}
