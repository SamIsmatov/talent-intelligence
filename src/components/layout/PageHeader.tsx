import type { ReactNode } from "react"
import { InfoTip } from "@/components/data-display/InfoTip"
import { Heading } from "@/components/text/Heading"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { PAGE_INFO } from "@/config/sections"
import type { PageKey } from "@/types"

export interface PageHeaderProps {
  page: PageKey
  title?: string
  /** how the numbers are made; shown with the page question behind the info icon */
  notes?: ReactNode[]
  children?: ReactNode
}

export function PageHeader({ page, title, notes = [], children }: PageHeaderProps) {
  const info = PAGE_INFO[page]
  const headingTitle = title ?? info.title

  return (
    <header data-vt="page-frame" className="flex min-h-7 shrink-0 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-1.5">
        <SidebarTrigger className="shrink-0 md:hidden" aria-label="Open navigation menu" />
        <div data-vt="page-title" className="w-fit max-w-full">
          <Heading level="page">{headingTitle}</Heading>
        </div>
        <InfoTip label={`About ${headingTitle}`}>
          <p className="text-foreground">{info.question}</p>
          {notes.length > 0 && (
            <ul className="list-disc space-y-1 pl-4">
              {notes.map((note, index) => (
                <li key={index}>{note}</li>
              ))}
            </ul>
          )}
        </InfoTip>
      </div>
      {children}
    </header>
  )
}
