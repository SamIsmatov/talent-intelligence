import { useEffect } from "react"
import { MotionConfig } from "motion/react"
import { RouterProvider } from "react-router-dom"
import { NavigationPreloadContext } from "@/components/layout/NavigationPreloadContext"
import { TooltipProvider } from "@/components/ui/tooltip"
import { snapshot } from "@/data"
import { preloadAllRoutes, preloadRoute, router } from "./router"

export function App() {
  useEffect(() => {
    void preloadAllRoutes().then(() => {
      if (snapshot.isSample) document.title = `SAMPLE · ${document.title}`
    })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <NavigationPreloadContext value={preloadRoute}>
          <RouterProvider router={router} />
        </NavigationPreloadContext>
      </TooltipProvider>
    </MotionConfig>
  )
}
