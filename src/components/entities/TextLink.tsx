import type { ReactNode } from "react"
import { Link } from "react-router-dom"

export interface TextLinkProps {
  to: string
  children: ReactNode
}

export function TextLink({ to, children }: TextLinkProps) {
  return (
    <Link
      to={to}
      viewTransition
      className="text-info-text hover:underline focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {children}
    </Link>
  )
}
