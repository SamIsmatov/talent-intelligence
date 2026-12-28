import { createContext, useContext } from "react"

export type Surface = "card" | "muted" | "demo"

export const SURFACE_BG: Record<Surface, string> = {
  card: "bg-card",
  muted: "bg-muted",
  demo: "bg-demo-surface",
}

export const SurfaceContext = createContext<Surface>("card")

export function useSurface(): Surface {
  return useContext(SurfaceContext)
}
