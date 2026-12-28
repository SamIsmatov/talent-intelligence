import { type FormEvent, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export interface ChatComposerProps {
  placeholder: string
  label: string
  onSend: (text: string) => void
}

/** Question input focused on mount; submits non-empty trimmed text on Enter or click. */
export function ChatComposer({ placeholder, label, onSend }: ChatComposerProps) {
  const [value, setValue] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return
    onSend(trimmed)
    setValue("")
  }

  return (
    <form onSubmit={handleSubmit} autoComplete="off" className="flex items-center gap-2">
      <Input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 flex-1"
      />
      <Button type="submit" size="lg">
        {label}
      </Button>
    </form>
  )
}
