import type { ReactNode } from "react"

export interface NotAvailableProps {
  children?: ReactNode
  title?: string
}

export function NotAvailable({ children = "n/a", title }: NotAvailableProps) {
  return (
    <span title={title} className="font-normal italic text-muted-foreground">
      {children}
    </span>
  )
}
