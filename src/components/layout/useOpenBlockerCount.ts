import { useEffect, useState } from "react"
import { loadSnapshot } from "@/data"

/** 0 until the data is loaded; the sidebar is on screen before that. */
export function useOpenBlockerCount(): number {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let active = true
    loadSnapshot()
      .then(() => import("@/domain/issues"))
      .then(({ OPEN_BLOCKER_COUNT }) => {
        if (active) setCount(OPEN_BLOCKER_COUNT)
      })
      .catch(() => undefined) // the page itself shows the loading error
    return () => {
      active = false
    }
  }, [])

  return count
}
