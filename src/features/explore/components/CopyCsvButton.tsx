import { useEffect, useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface CopyCsvButtonProps {
  csv: string
}

const RESET_MS = 1800

export function CopyCsvButton({ csv }: CopyCsvButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), RESET_MS)
    return () => clearTimeout(timer)
  }, [status])

  const copy = () =>
    navigator.clipboard.writeText(csv).then(
      () => setStatus("copied"),
      () => setStatus("failed"),
    )
  const Icon = status === "copied" ? Check : Copy

  return (
    <Button variant="outline" onClick={copy} className="min-w-32" aria-live="polite">
      <Icon className="size-4" aria-hidden="true" />
      {status === "copied" ? "Copied" : status === "failed" ? "Not allowed" : "Copy as CSV"}
    </Button>
  )
}
