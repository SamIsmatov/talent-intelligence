import type { ReactNode } from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Search } from "lucide-react"

export interface SearchPopupProps {
  label: string
  align?: "start" | "end"
  /** the `Combobox.List` */
  children: ReactNode
  footer?: ReactNode
}

/** Floating list with a search box on top, for use inside a `Combobox.Root`. */
export function SearchPopup({ label, align = "start", children, footer }: SearchPopupProps) {
  return (
    <Combobox.Portal>
      <Combobox.Positioner align={align} sideOffset={4} collisionPadding={8} className="isolate z-50">
        <Combobox.Popup
          aria-label={label}
          className="flex max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-1 rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md outline-hidden duration-150 data-open:animate-in data-open:zoom-in-95 data-open:slide-in-from-top-2 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <div className="flex h-9 shrink-0 items-center gap-2 rounded-md bg-field px-2.5">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <Combobox.Input
              placeholder="Search…"
              aria-label="Search the list"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Combobox.Empty className="px-2.5 py-2 text-muted-foreground empty:hidden">No match</Combobox.Empty>
          {children}
          {footer}
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  )
}
