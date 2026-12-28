import { lazy, Suspense, useEffect, useState } from "react"
import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { loadSnapshot } from "@/data"
import { usePreferencesStore } from "@/store/usePreferencesStore"
import { AppSidebar } from "./AppSidebar"

// Searches the data, so its code may only run after the data is there.
const QuickSearchDialog = lazy(async () => {
  await loadSnapshot()
  const { QuickSearchDialog: Dialog } = await import("./QuickSearchDialog")
  return { default: Dialog }
})

export function AppShell() {
  const sidebarOpen = usePreferencesStore((store) => store.sidebarOpen)
  const setSidebarOpen = usePreferencesStore((store) => store.setSidebarOpen)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <AppSidebar onOpenSearch={() => setSearchOpen(true)} />
      <SidebarInset className="min-w-0">
        <Outlet />
      </SidebarInset>
      <Suspense fallback={null}>
        <QuickSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      </Suspense>
    </SidebarProvider>
  )
}
