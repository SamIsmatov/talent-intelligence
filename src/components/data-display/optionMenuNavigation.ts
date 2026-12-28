export function nextMenuOptionIndex(key: string, activeIndex: number, count: number): number | null {
  if (!count) return null
  if (key === "ArrowDown") return (activeIndex + 1) % count
  if (key === "ArrowUp") return (activeIndex - 1 + count) % count
  if (key === "Home") return 0
  if (key === "End") return count - 1
  return null
}
