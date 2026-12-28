import { useContext } from "react"
import { useReducedMotionConfig } from "motion/react"
import {
  matchPath,
  resolvePath,
  UNSAFE_LocationContext,
  UNSAFE_ViewTransitionContext,
} from "react-router-dom"

export function useOpenTransition(to: string): boolean {
  const reduced = Boolean(useReducedMotionConfig())
  const vtContext = useContext(UNSAFE_ViewTransitionContext)
  const locationContext = useContext(UNSAFE_LocationContext)

  if (reduced || !vtContext || !vtContext.isTransitioning) {
    return false
  }

  const basePathname = locationContext?.location.pathname ?? "/"
  const target = resolvePath(to, basePathname)

  return (
    matchPath(target.pathname, vtContext.nextLocation.pathname) != null ||
    matchPath(target.pathname, vtContext.currentLocation.pathname) != null
  )
}
