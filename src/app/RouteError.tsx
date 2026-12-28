import { EmptyState } from "@/components/data-display/EmptyState"
import { Button } from "@/components/ui/button"

export function RouteError() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3">
      <EmptyState>This page could not be loaded.</EmptyState>
      <Button onClick={() => window.location.reload()}>Reload</Button>
    </div>
  )
}
